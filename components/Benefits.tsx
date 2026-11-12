import { Reveal } from "./motion";
import { MessageCircle, Clock, CalendarCheck, TrendingUp, Headphones, Sparkles } from "lucide-react";
const stats = [["94h", "Horas ahorradas", "al mes por clínica"], ["186", "Citas generadas", "en los últimos 30 días"], ["32", "Cancelaciones evitadas", "con recordatorios y reservas"], ["48", "Pacientes recuperados", "con seguimiento automático"]];
const items = [
  [MessageCircle, "Nunca pierdas un paciente", "Responde cada WhatsApp en segundos, incluso fuera del horario de atención."],
  [Clock, "Atención las 24 horas", "Atiende consultas incluso cuando tu clínica está cerrada: capta pacientes mientras descansas."],
  [CalendarCheck, "Menos cancelaciones", "Confirma citas, envía recordatorios y solicita adelantos por Yape o Plin."],
  [TrendingUp, "Más citas confirmadas", "Convierte conversaciones en citas confirmadas con seguimiento oportuno."],
  [Headphones, "Menos carga operativa", "Consigue más pacientes sin contratar más personal administrativo."],
  [Sparkles, "Respuestas naturales", "Comprende texto y audios, y conversa con el tono de tu clínica."]] as const;
export function Benefits() {
  return (<section id="beneficios" className="bg-navy px-5 py-28 sm:px-8 lg:px-12 lg:py-36 text-white"><Reveal className="mx-auto max-w-7xl">
    <div className="grid gap-6 md:grid-cols-2 md:items-end"><div><p className="text-xs font-bold tracking-widest text-brand">RESULTADOS QUE IMPORTAN</p>
      <h2 className="mt-3 text-4xl font-extrabold md:text-6xl">Más citas. Menos tareas repetitivas.</h2></div>
      <p className="text-slate-400">Mientras tu equipo cuida sonrisas, OdontoFlow AI responde, agenda y hace seguimiento a cada paciente que escribe.</p></div>
    <div className="mt-12 grid grid-cols-2 divide-white/10 rounded-2xl border border-white/10 bg-white/[.03] md:grid-cols-4 md:divide-x">{stats.map(([n, l, s]) => <div key={l} className="p-8"><p className="text-5xl font-extrabold">{n}</p><p className="mt-3 text-sm font-semibold">{l}</p><p className="text-xs text-slate-500">{s}</p></div>)}</div>
    <div className="mt-6 grid gap-4 md:grid-cols-3">{items.map(([I, t, d]) => <div key={t} className="rounded-3xl border border-white/10 bg-white/[.03] p-8 transition duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:border-brand/50 hover:bg-white/[.06] hover:shadow-2xl hover:shadow-brand/20"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/20 text-brand"><I className="h-5 w-5" /></span><h3 className="mt-5 font-bold">{t}</h3><p className="mt-2 text-[15px] leading-6 text-slate-400">{d}</p></div>)}</div>
  </Reveal></section>);
}
