-- OdontoFlow: pacientes, citas y conversaciones de una clínica con un sillón.

create table public.services (
  id text primary key,
  name text not null,
  minutes int not null check (minutes between 15 and 240),
  price_from numeric(8,2) not null check (price_from >= 0),
  active boolean not null default true
);

-- weekday: 0 = domingo ... 6 = sábado. Un día sin fila está cerrado.
create table public.business_hours (
  weekday int primary key check (weekday between 0 and 6),
  opens time not null,
  closes time not null check (closes > opens)
);

create table public.patients (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('web', 'whatsapp')),
  contact text not null check (length(contact) between 6 and 64),
  name text,
  created_at timestamptz not null default now(),
  unique (channel, contact)
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id) on delete cascade,
  service_id text not null references public.services (id),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  status text not null default 'confirmada'
    check (status in ('confirmada', 'atendida', 'cancelada', 'no_asistio')),
  created_at timestamptz not null default now(),
  -- La base de datos impide dos citas a la misma hora, aunque lleguen a la vez.
  constraint sin_cruces exclude using gist (tstzrange(starts_at, ends_at) with &&)
    where (status = 'confirmada')
);
create index on public.appointments (starts_at);
create index on public.appointments (patient_id);
create index on public.appointments (service_id);

create table public.messages (
  id bigint generated always as identity primary key,
  patient_id uuid not null references public.patients (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  external_id text unique, -- id de WhatsApp: evita responder dos veces
  created_at timestamptz not null default now()
);
create index on public.messages (patient_id, id);
create index on public.messages (created_at);

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- Permisos: solo el personal registrado en staff lee los datos.
alter table public.services enable row level security;
alter table public.business_hours enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.messages enable row level security;
alter table public.staff enable row level security;

revoke all on public.services, public.business_hours, public.patients,
  public.appointments, public.messages, public.staff from anon, authenticated;
grant select on public.services, public.business_hours, public.patients,
  public.appointments, public.messages, public.staff to authenticated;
grant update (status) on public.appointments to authenticated;
grant all on public.services, public.business_hours, public.patients,
  public.appointments, public.messages, public.staff to service_role;

create policy "ver mi acceso" on public.staff for select to authenticated
  using (user_id = (select auth.uid()));
create policy "personal lee" on public.services for select to authenticated
  using (exists (select 1 from public.staff));
create policy "personal lee" on public.business_hours for select to authenticated
  using (exists (select 1 from public.staff));
create policy "personal lee" on public.patients for select to authenticated
  using (exists (select 1 from public.staff));
create policy "personal lee" on public.messages for select to authenticated
  using (exists (select 1 from public.staff));
create policy "personal lee" on public.appointments for select to authenticated
  using (exists (select 1 from public.staff));
create policy "personal actualiza" on public.appointments for update to authenticated
  using (exists (select 1 from public.staff))
  with check (exists (select 1 from public.staff));

-- Funciones del bot. Las horas entran y salen en hora de Lima: 2027-01-04T16:00.

create function public.bot_slots(p_service text, p_date date, p_ignore uuid default null)
returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_char(s.t, 'YYYY-MM-DD"T"HH24:MI') order by s.t), '[]'::jsonb)
  from public.services sv
  join public.business_hours h on h.weekday = extract(dow from p_date)
  cross join lateral generate_series(
    p_date + h.opens,
    p_date + h.closes - make_interval(mins => sv.minutes),
    interval '30 minutes') as s(t)
  where sv.id = p_service and sv.active
    and s.t at time zone 'America/Lima' > now()
    and p_date <= (now() at time zone 'America/Lima')::date + 60
    and not exists (
      select 1 from public.appointments a
      where a.status = 'confirmada' and a.id is distinct from p_ignore
        and tstzrange(a.starts_at, a.ends_at) && tstzrange(
          s.t at time zone 'America/Lima',
          (s.t + make_interval(mins => sv.minutes)) at time zone 'America/Lima'));
$$;

create function public.bot_book(p_patient uuid, p_service text, p_start timestamp, p_name text)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_id uuid;
begin
  if length(trim(coalesce(p_name, ''))) < 2 then
    return jsonb_build_object('ok', false, 'error', 'falta_nombre');
  end if;
  perform 1 from public.patients where id = p_patient for update;
  if (select count(*) from public.appointments
      where patient_id = p_patient and status = 'confirmada' and starts_at > now()) >= 3 then
    return jsonb_build_object('ok', false, 'error', 'maximo_3_citas_pendientes');
  end if;
  if not public.bot_slots(p_service, p_start::date) ? to_char(p_start, 'YYYY-MM-DD"T"HH24:MI') then
    return jsonb_build_object('ok', false, 'error', 'horario_no_disponible');
  end if;
  insert into public.appointments (patient_id, service_id, starts_at, ends_at)
  select p_patient, id, p_start at time zone 'America/Lima',
    (p_start + make_interval(mins => minutes)) at time zone 'America/Lima'
  from public.services where id = p_service
  returning id into v_id;
  update public.patients set name = left(trim(p_name), 80) where id = p_patient;
  return jsonb_build_object('ok', true, 'cita_id', v_id,
    'inicio', to_char(p_start, 'YYYY-MM-DD"T"HH24:MI'));
exception when exclusion_violation then
  return jsonb_build_object('ok', false, 'error', 'horario_no_disponible');
end;
$$;

create function public.bot_reschedule(p_patient uuid, p_appointment uuid, p_start timestamp)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_service text;
begin
  select service_id into v_service from public.appointments
  where id = p_appointment and patient_id = p_patient
    and status = 'confirmada' and starts_at > now()
  for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'cita_no_encontrada');
  end if;
  if not public.bot_slots(v_service, p_start::date, p_appointment)
      ? to_char(p_start, 'YYYY-MM-DD"T"HH24:MI') then
    return jsonb_build_object('ok', false, 'error', 'horario_no_disponible');
  end if;
  update public.appointments set
    starts_at = p_start at time zone 'America/Lima',
    ends_at = p_start at time zone 'America/Lima' + (ends_at - starts_at)
  where id = p_appointment;
  return jsonb_build_object('ok', true, 'cita_id', p_appointment,
    'inicio', to_char(p_start, 'YYYY-MM-DD"T"HH24:MI'));
exception when exclusion_violation then
  return jsonb_build_object('ok', false, 'error', 'horario_no_disponible');
end;
$$;

create function public.bot_cancel(p_patient uuid, p_appointment uuid)
returns jsonb language plpgsql set search_path = '' as $$
begin
  update public.appointments set status = 'cancelada'
  where id = p_appointment and patient_id = p_patient
    and status = 'confirmada' and starts_at > now();
  if not found then
    return jsonb_build_object('ok', false, 'error', 'cita_no_encontrada');
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

-- Registra el mensaje y devuelve todo lo que el modelo necesita para responder.
create function public.bot_begin(p_channel text, p_contact text, p_text text, p_external_id text default null)
returns jsonb language plpgsql set search_path = '' as $$
declare
  v_patient public.patients;
  v_message bigint;
  v_today date := (now() at time zone 'America/Lima')::date;
begin
  insert into public.patients (channel, contact) values (p_channel, p_contact)
  on conflict (channel, contact) do update set contact = excluded.contact
  returning * into v_patient;

  -- Límites diarios: protegen el gasto en IA, sobre todo del chat web público.
  if (select count(*) from public.messages
      where patient_id = v_patient.id and role = 'user'
        and created_at > now() - interval '1 day') >= 40
    or (p_channel = 'web' and (select count(*) from public.messages m
      join public.patients p on p.id = m.patient_id
      where p.channel = 'web' and m.role = 'user'
        and m.created_at > now() - interval '1 day') >= 300) then
    return jsonb_build_object('status', 'limit');
  end if;

  insert into public.messages (patient_id, role, content, external_id)
  values (v_patient.id, 'user', p_text, p_external_id)
  on conflict (external_id) do nothing
  returning id into v_message;
  if v_message is null then
    return jsonb_build_object('status', 'duplicate');
  end if;

  return jsonb_build_object(
    'status', 'ok',
    'message_id', v_message,
    'patient_id', v_patient.id,
    'name', v_patient.name,
    'now', to_char(now() at time zone 'America/Lima', 'YYYY-MM-DD"T"HH24:MI'),
    'services', (select jsonb_agg(jsonb_build_object('id', id, 'name', name,
        'minutes', minutes, 'price_from', price_from) order by name)
      from public.services where active),
    'days', (select jsonb_agg(jsonb_build_object('date', d::date, 'weekday', extract(dow from d)::int,
        'opens', to_char(h.opens, 'HH24:MI'), 'closes', to_char(h.closes, 'HH24:MI')) order by d)
      from generate_series(v_today::timestamp, v_today + 13, interval '1 day') d
      left join public.business_hours h on h.weekday = extract(dow from d)),
    'appointments', (select coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'service', s.name,
        'service_id', s.id,
        'start', to_char(a.starts_at at time zone 'America/Lima', 'YYYY-MM-DD"T"HH24:MI'))
        order by a.starts_at), '[]'::jsonb)
      from public.appointments a join public.services s on s.id = a.service_id
      where a.patient_id = v_patient.id and a.status = 'confirmada' and a.starts_at > now()),
    'history', (select jsonb_agg(jsonb_build_object('role', role, 'content', content) order by id)
      from (select id, role, content from public.messages
        where patient_id = v_patient.id order by id desc limit 16) m));
end;
$$;

create function public.bot_reply(p_patient uuid, p_text text)
returns void language sql set search_path = '' as $$
  insert into public.messages (patient_id, role, content) values (p_patient, 'assistant', p_text);
$$;

-- Si algo falla, se borra el mensaje para que el reintento no parezca un duplicado.
create function public.bot_abort(p_message bigint)
returns void language sql set search_path = '' as $$
  delete from public.messages where id = p_message;
$$;

revoke execute on function public.bot_slots, public.bot_book, public.bot_reschedule,
  public.bot_cancel, public.bot_begin, public.bot_reply, public.bot_abort
  from public, anon, authenticated;
grant execute on function public.bot_slots, public.bot_book, public.bot_reschedule,
  public.bot_cancel, public.bot_begin, public.bot_reply, public.bot_abort
  to service_role;

-- Datos de la clínica de ejemplo.
insert into public.services (id, name, minutes, price_from) values
  ('evaluacion', 'Evaluación', 30, 50),
  ('limpieza', 'Limpieza dental', 60, 120),
  ('blanqueamiento', 'Blanqueamiento', 90, 350),
  ('ortodoncia', 'Control de ortodoncia', 30, 100),
  ('endodoncia', 'Endodoncia', 90, 400);
insert into public.business_hours (weekday, opens, closes) values
  (1, '08:00', '19:00'), (2, '08:00', '19:00'), (3, '08:00', '19:00'),
  (4, '08:00', '19:00'), (5, '08:00', '19:00'), (6, '09:00', '13:00');
