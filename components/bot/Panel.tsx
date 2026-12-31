"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { Logo } from "@/components/Logo";
import { configured, supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const TZ = "America/Lima"; // Sin horario de verano: siempre UTC-5.
const DAY = 86_400_000;
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: TZ });
export const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
export const startOf = (day: string) => `${day}T00:00:00-05:00`;
const dayOf = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ });
const hour = (iso: string) => new Date(iso).toLocaleTimeString("es-PE", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
const longDay = (day: string) => new Date(startOf(day)).toLocaleDateString("es-PE", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" });

type Patient = { id: string; name: string | null; channel: string; contact: string };
export type Status = "confirmada" | "atendida" | "cancelada" | "no_asistio";
export type Appointment = { id: string; starts_at: string; ends_at: string; status: Status; services: { name: string }; patients: Patient };
export type Message = { id: number; role: string; content: string; created_at: string };

const STATUS: Record<Status, [string, string]> = {
  confirmada: ["Confirmada", "bg-brand-soft text-brand"],
  atendida: ["Atendida", "bg-emerald-50 text-emerald-700"],
  cancelada: ["Cancelada", "bg-slate-100 text-slate-500"],
  no_asistio: ["No asistió", "bg-amber-50 text-amber-800"],
};
const who = (p: Patient) => p.name ?? "Sin nombre";
const via = (p: Patient) => (p.channel === "whatsapp" ? `WhatsApp +${p.contact}` : "Chat web");
const button = "rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium hover:border-brand hover:text-brand";

/** De dónde salen los datos: Supabase en el panel real, memoria en la demo. */
export type Source = {
  appointments(from: string): Promise<Appointment[]>;
  setStatus(id: string, status: Status): Promise<void>;
  messages(patientId: string): Promise<Message[]>;
};

const live: Source = {
  async appointments(from) {
    const { data, error } = await supabase.from("appointments")
      .select("id, starts_at, ends_at, status, services(name), patients(id, name, channel, contact)")
      .gte("starts_at", startOf(from)).lt("starts_at", startOf(addDays(from, 7))).order("starts_at")
      .overrideTypes<Appointment[], { merge: false }>();
    if (error) throw error;
    return data;
  },
  async setStatus(id, status) {
    const { error } = await supabase.from("appointments").update({ status }).eq("id", id);
    if (error) throw error;
  },
  async messages(patientId) {
    const { data, error } = await supabase.from("messages").select("id, role, content, created_at").eq("patient_id", patientId)
      .order("id", { ascending: false }).limit(100);
    if (error) throw error;
    return data.reverse();
  },
};

export function Panel() {
  const [session, setSession] = useState<Session | null>();
  const [staff, setStaff] = useState<boolean>();
  const user = session?.user.id;
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    setStaff(undefined);
    if (user) supabase.from("staff").select("user_id").then(({ data }) => setStaff(Boolean(data?.length)));
  }, [user]);

  if (!configured) return <p className="p-8">El panel aún no está conectado a Supabase.</p>;
  if (session === null) return <Login />;
  if (!session || staff === undefined) return <p className="p-8 text-slate-500">Cargando…</p>;
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Logo />
          <button onClick={() => supabase.auth.signOut()} className="flex items-center gap-2 text-sm text-slate-600 hover:text-navy"><LogOut className="h-4 w-4" />Salir</button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        {staff ? <Agenda source={live} /> : <p>Tu cuenta no tiene acceso al panel. Pide que la agreguen al personal de la clínica.</p>}
      </main>
    </div>
  );
}

function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
    setBusy(false);
    setError(!error ? "" : error.code === "invalid_credentials" ? "Correo o contraseña incorrectos." : "No se pudo entrar. Intenta de nuevo.");
  }
  const input = "mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-base outline-none focus:border-brand";
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <Logo />
        <h1 className="text-2xl font-extrabold">Entra al panel</h1>
        <label className="block text-sm font-medium">Correo<input name="email" type="email" required autoComplete="email" className={input} /></label>
        <label className="block text-sm font-medium">Contraseña<input name="password" type="password" required autoComplete="current-password" className={input} /></label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded-xl bg-brand py-3 font-semibold text-white disabled:opacity-50">{busy ? "Entrando…" : "Entrar"}</button>
        <Link href="/panel/demo" className="block text-center text-sm font-medium text-brand hover:underline">Ver una demo sin cuenta</Link>
      </form>
    </main>
  );
}

export function Agenda({ source }: { source: Source }) {
  const [from, setFrom] = useState(today);
  const [items, setItems] = useState<Appointment[]>();
  const [error, setError] = useState("");
  const [open, setOpen] = useState<Patient>();

  const week = useRef(from);
  week.current = from;
  const load = useCallback(async () => {
    const data = await source.appointments(from).catch(() => null);
    if (week.current !== from) return; // Llegó tarde: ya se cambió de semana.
    if (!data) return setError("No se pudieron cargar las citas.");
    setError("");
    setItems(data);
  }, [from, source]);
  useEffect(() => {
    load();
    const timer = setInterval(load, 15_000); // Las citas nuevas del bot aparecen solas.
    return () => clearInterval(timer);
  }, [load]);

  async function change(a: Appointment, status: Status) {
    if (status === "cancelada" && !confirm(`¿Cancelar la cita de ${who(a.patients)}? El bot no le avisará.`)) return;
    const ok = await source.setStatus(a.id, status).then(() => true, () => false);
    await load();
    if (!ok) setError("No se pudo cambiar la cita.");
  }

  const days = [...new Set(items?.map((a) => dayOf(a.starts_at)))];
  const active = items?.filter((a) => a.status !== "cancelada").length ?? 0;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Citas</h1>
          <p className="mt-1 text-slate-500">{longDay(from)} al {longDay(addDays(from, 6))}{items && ` · ${active} ${active === 1 ? "cita" : "citas"}`}</p>
        </div>
        <div className="flex gap-2">
          <button aria-label="Semana anterior" onClick={() => setFrom(addDays(from, -7))} className={button}><ChevronLeft className="h-4 w-4" /></button>
          <button onClick={() => setFrom(today())} className={button}>Hoy</button>
          <button aria-label="Semana siguiente" onClick={() => setFrom(addDays(from, 7))} className={button}><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {items?.length === 0 && <p className="mt-8 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500">No hay citas en estos días. Las que agende el bot aparecerán aquí.</p>}
      {days.map((day) => (
        <section key={day} className="mt-8">
          <h2 className="font-bold first-letter:uppercase">{longDay(day)}</h2>
          <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {items!.filter((a) => dayOf(a.starts_at) === day).map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 p-4">
                <span className="w-36 text-sm font-semibold tabular-nums">{hour(a.starts_at)}<span className="block font-normal text-slate-500">hasta {hour(a.ends_at)}</span></span>
                <span className="min-w-40 flex-1"><b className={cn("block", a.status === "cancelada" && "text-slate-500 line-through")}>{who(a.patients)}</b><span className="text-sm text-slate-500">{a.services.name} · {via(a.patients)}</span></span>
                <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", STATUS[a.status][1])}>{STATUS[a.status][0]}</span>
                <span className="flex flex-wrap gap-2">
                  <button onClick={() => setOpen(a.patients)} className={button}>Conversación</button>
                  {a.status === "confirmada" && (new Date(a.starts_at) > new Date()
                    ? <button onClick={() => change(a, "cancelada")} className={button}>Cancelar</button>
                    : <><button onClick={() => change(a, "atendida")} className={button}>Atendida</button><button onClick={() => change(a, "no_asistio")} className={button}>No asistió</button></>)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {open && <Conversation source={source} patient={open} onClose={() => setOpen(undefined)} />}
    </>
  );
}

function Conversation({ source, patient, onClose }: { source: Source; patient: Patient; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    source.messages(patient.id).then(setMessages, () => setFailed(true));
  }, [source, patient.id]);
  return (
    <dialog ref={(d) => { if (d && !d.open) d.showModal(); }} onClose={onClose}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-slate-50 p-0 backdrop:bg-navy/40">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 bg-white p-4">
          <div><h2 className="font-bold">{who(patient)}</h2><p className="text-sm text-slate-500">{via(patient)}</p></div>
          <form method="dialog"><button className={button}>Cerrar</button></form>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {failed && <p role="alert" className="text-sm text-red-700">No se pudo cargar la conversación.</p>}
          {messages?.map((m) => (
            <p key={m.id} className={cn("w-fit max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm", m.role === "assistant" ? "ml-auto bg-brand-soft" : "bg-white shadow-sm")}>{m.content}</p>
          ))}
        </div>
      </div>
    </dialog>
  );
}
