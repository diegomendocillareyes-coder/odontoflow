import { Reveal } from "./motion";
import { Check, Play } from "lucide-react";
export function ChatDemo() {
  return (<section className="bg-slate-50 px-5 py-28 sm:px-8 lg:px-12 lg:py-36"><div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 lg:gap-20">
    <Reveal direction="left"><p className="text-xs font-bold tracking-widest text-brand">UNA CONVERSACIÓN REAL</p>
      <h2 className="mt-3 text-4xl font-extrabold md:text-6xl">De “Hola, quisiera información” a cita confirmada</h2>
      <p className="mt-4 text-slate-500">OdontoFlow entiende la intención del paciente, resuelve sus dudas y encuentra el mejor horario sin intervención manual.</p>
      <ul className="mt-6 space-y-3 text-sm font-medium">{["Responde precios, tratamientos y disponibilidad", "Entiende y transcribe mensajes de audio", "Solicita el adelanto por Yape o Plin"].map(t => <li key={t} className="flex items-center gap-3"><span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-100 text-emerald-600"><Check className="h-3.5 w-3.5" /></span>{t}</li>)}</ul></Reveal>
    <Reveal direction="right" className="rounded-3xl border border-slate-200 bg-white p-2 shadow-xl"><div className="flex items-center gap-3 p-4"><span className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 text-sm font-bold text-brand">CS</span><div><p className="text-sm font-bold">Clínica Sonrisa</p><p className="text-xs text-emerald-500">En línea · Responde al instante</p></div></div>
      <div className="space-y-3 rounded-2xl bg-slate-50 p-4 text-xs">
        <p className="w-fit rounded-xl bg-white p-3 shadow-sm">Hola, quisiera saber el precio de una limpieza dental</p>
        <p className="ml-auto max-w-[85%] rounded-xl bg-blue-50 p-3"><b className="block text-[10px] text-brand">ODONTOFLOW AI</b>¡Hola, María! La limpieza dental tiene un costo desde S/ 120. Incluye evaluación inicial. ¿Te gustaría agendar una cita?</p>
        <div className="flex w-fit items-center gap-3 rounded-xl bg-white p-3 shadow-sm"><span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-white"><Play className="h-3 w-3" /></span><span className="text-slate-400">0:08</span></div>
        <p className="rounded-lg border border-blue-100 bg-blue-50 p-2"><b className="text-brand">Transcripción:</b> “Sí, podría ser mañana por la tarde.”</p>
        <p className="ml-auto max-w-[85%] rounded-xl bg-blue-50 p-3">Perfecto. Tengo disponibilidad mañana a las <b>4:00 p. m.</b> o <b>5:30 p. m.</b> ¿Cuál prefieres?</p></div></Reveal>
  </div></section>);
}
