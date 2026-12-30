// Prueba el bot contra un Postgres real en memoria (PGlite) con un modelo simulado.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { handleMessage, type Llm, type Msg, type Rpc } from "../supabase/functions/bot/agent.ts";

let db: PGlite;
let rpc: Rpc;

beforeEach(async () => {
  db = new PGlite();
  // Lo mínimo que Supabase ya trae.
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql as
      $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role;`);
  const dir = new URL("../supabase/migrations/", import.meta.url);
  for (const file of readdirSync(dir).sort()) await db.exec(readFileSync(new URL(file, dir), "utf8"));
  await db.exec("set role service_role");
  rpc = async (name, args) => {
    const keys = Object.keys(args);
    const sql = `select public.${name}(${keys.map((k, i) => `${k} => $${i + 1}`).join(", ")}) as r`;
    return (await db.query<{ r: any }>(sql, Object.values(args))).rows[0].r;
  };
});

const WEB = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
const say = (contact: string, text: string) => ({ channel: "web" as const, contact, text });

/** Próxima fecha con ese día de la semana (0 = domingo), siempre después de hoy. */
function next(weekday: number): string {
  const d = new Date(Date.now() - 5 * 3600_000);
  do d.setUTCDate(d.getUTCDate() + 1); while (d.getUTCDay() !== weekday);
  return d.toISOString().slice(0, 10);
}

/** Modelo simulado: sigue un guion de herramientas y termina con un texto. */
function script(...steps: ([string, Record<string, unknown>] | string)[]) {
  const seen: Msg[][] = [];
  const llm: Llm = async (messages) => {
    seen.push(structuredClone(messages));
    const step = steps.shift()!;
    if (typeof step === "string") return { role: "assistant", content: step };
    return {
      role: "assistant",
      content: null,
      tool_calls: [
        { id: `c${seen.length}`, type: "function", function: { name: step[0], arguments: JSON.stringify(step[1]) } },
      ],
    };
  };
  const results = () => seen.at(-1)!.filter((m) => m.role === "tool").map((m) => JSON.parse(m.content!));
  return { llm, seen, results };
}

const patient = async (contact: string) =>
  (await rpc("bot_begin", { p_channel: "web", p_contact: contact, p_text: "hola" })).patient_id;
const book = (p: string, start: string, service = "limpieza") =>
  rpc("bot_book", { p_patient: p, p_service: service, p_start: start, p_name: "María Torres" });

test("consulta horarios, agenda y guarda la conversación", async () => {
  const day = next(1);
  const s = script(
    ["consultar_horarios", { servicio_id: "limpieza", fecha: day }],
    ["agendar_cita", { servicio_id: "limpieza", inicio: `${day}T16:00`, nombre: "María Torres" }],
    "Listo, María.",
  );
  assert.equal(await handleMessage(rpc, s.llm, say(WEB, "Quiero una limpieza el lunes a las 4")), "Listo, María.");
  const [slots, booked] = s.results();
  assert.equal(slots.horarios[0], `${day}T08:00`);
  assert.equal(slots.horarios.at(-1), `${day}T18:00`);
  assert.equal(booked.ok, true);

  const { rows } = await db.query<any>(
    "select a.status, a.starts_at, p.name from appointments a join patients p on p.id = a.patient_id",
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, "María Torres");
  assert.equal(rows[0].starts_at.toISOString(), `${day}T21:00:00.000Z`); // 4 p. m. en Lima

  const again = script("Tienes una cita.");
  await handleMessage(rpc, again.llm, say(WEB, "¿Qué citas tengo?"));
  assert.match(again.seen[0][0].content!, new RegExp(`Limpieza dental, ${day}T16:00`));
  assert.deepEqual(again.seen[0].slice(1).map((m) => m.role), ["user", "assistant", "user"]);
});

test("no permite dos citas que se crucen", async () => {
  const day = next(2);
  assert.equal((await book(await patient(WEB), `${day}T10:00`)).ok, true);
  const other = await patient(OTHER);
  assert.equal((await book(other, `${day}T10:30`)).error, "horario_no_disponible");
  assert.equal((await book(other, `${day}T11:00`)).ok, true);
  const slots = await rpc("bot_slots", { p_service: "limpieza", p_date: day });
  assert.ok(!slots.includes(`${day}T09:30`) && slots.includes(`${day}T09:00`) && slots.includes(`${day}T12:00`));
});

test("rechaza domingos, horas fuera de atención, el pasado y servicios inexistentes", async () => {
  const p = await patient(WEB);
  for (const start of [`${next(0)}T10:00`, `${next(1)}T18:30`, `${next(1)}T10:10`, "2020-01-06T10:00"]) {
    assert.equal((await book(p, start)).error, "horario_no_disponible", start);
  }
  assert.equal((await book(p, `${next(1)}T10:00`, "cirugia")).error, "horario_no_disponible");
});

test("reprograma y cancela solo las citas propias", async () => {
  const day = next(3);
  const { cita_id } = await book(await patient(WEB), `${day}T10:00`);

  const other = script(
    ["cancelar_cita", { cita_id }],
    ["reprogramar_cita", { cita_id, inicio: `${day}T12:00` }],
    "No encontré esa cita.",
  );
  await handleMessage(rpc, other.llm, say(OTHER, "Cancela la cita"));
  assert.deepEqual(other.results().map((r) => r.error), ["cita_no_encontrada", "cita_no_encontrada"]);

  // Moverla 30 minutos se cruza con ella misma, y debe poder.
  const owner = script(
    ["consultar_horarios_para_reprogramar", { cita_id, fecha: day }],
    ["reprogramar_cita", { cita_id, inicio: `${day}T10:30` }],
    ["cancelar_cita", { cita_id }],
    "Cancelada.",
  );
  await handleMessage(rpc, owner.llm, say(WEB, "Muévela y luego cancélala"));
  const [slots, moved, cancelled] = owner.results();
  assert.ok(slots.horarios.includes(`${day}T10:30`));
  assert.equal(moved.ok, true);
  assert.equal(cancelled.ok, true);
  assert.ok((await rpc("bot_slots", { p_service: "limpieza", p_date: day })).includes(`${day}T10:30`));
});

test("limita a 3 citas pendientes por paciente", async () => {
  const p = await patient(WEB);
  for (const h of ["08:00", "09:00", "10:00"]) assert.equal((await book(p, `${next(4)}T${h}`)).ok, true);
  assert.equal((await book(p, `${next(4)}T11:00`)).error, "maximo_3_citas_pendientes");
});

test("datos mal formados del modelo no cortan la conversación", async () => {
  const s = script(["consultar_horarios", { servicio_id: "limpieza", fecha: "el lunes" }], "¿Qué fecha prefieres?");
  assert.equal(await handleMessage(rpc, s.llm, say(WEB, "El lunes")), "¿Qué fecha prefieres?");
  assert.equal(s.results()[0].error, "no_se_pudo_completar");
});

test("WhatsApp: ignora un mensaje repetido, pero reintenta si el modelo falló", async () => {
  const m = { channel: "whatsapp" as const, contact: "51999999999", text: "Hola", externalId: "wamid.1" };
  const down: Llm = async () => {
    throw new Error("caído");
  };
  await assert.rejects(handleMessage(rpc, down, m));
  assert.equal(await handleMessage(rpc, script("¡Hola!").llm, m), "¡Hola!");
  assert.equal(await handleMessage(rpc, script("no debería").llm, m), null);
});

test("corta al llegar al límite diario de mensajes", async () => {
  const p = await patient(WEB);
  await db.query(
    "insert into messages (patient_id, role, content) select $1, 'user', 'x' from generate_series(1, 39)",
    [p],
  );
  assert.match((await handleMessage(rpc, script("no").llm, say(WEB, "hola")))!, /límite/);
});

test("permisos: solo el personal ve los datos y nadie más ejecuta las funciones", async () => {
  await book(await patient(WEB), `${next(5)}T10:00`);
  const staff = "33333333-3333-4333-8333-333333333333";
  const stranger = "44444444-4444-4444-8444-444444444444";
  await db.exec(`reset role; insert into auth.users values ('${staff}'), ('${stranger}');
    insert into staff values ('${staff}')`);
  const count = async (uid: string) => {
    await db.exec(`set role authenticated; set test.uid = '${uid}'`);
    return (await db.query("select * from appointments")).rows.length;
  };
  assert.equal(await count(stranger), 0);
  assert.equal((await db.query("update appointments set status = 'cancelada'")).affectedRows, 0);
  assert.equal(await count(staff), 1);
  assert.equal((await db.query("update appointments set status = 'atendida'")).affectedRows, 1);
  await assert.rejects(db.query("update appointments set starts_at = now()"), /permission denied/);
  await assert.rejects(db.query("insert into staff values ($1)", [stranger]), /permission denied/);
  await assert.rejects(rpc("bot_slots", { p_service: "limpieza", p_date: next(1) }), /permission denied/);
  await db.exec("set role anon");
  await assert.rejects(db.query("select * from patients"), /permission denied/);
  await assert.rejects(rpc("bot_slots", { p_service: "limpieza", p_date: next(1) }), /permission denied/);
});
