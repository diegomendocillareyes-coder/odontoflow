import { Check } from "lucide-react";
import { PLANS } from "@/lib/site";
import { WhatsAppButton } from "./WhatsAppButton";
import { Reveal, Lift } from "./motion";
import { cn } from "@/lib/utils";
export function Pricing() {
  return (<section id="precios" className="bg-slate-50 px-5 py-28 sm:px-8 lg:px-12 lg:py-36"><div className="mx-auto max-w-6xl text-center">
    <Reveal><p className="text-xs font-bold tracking-widest text-brand">PLANES TRANSPARENTES</p>
      <h2 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold md:text-6xl">Invierte en una recepción que nunca para</h2>
      <p className="mt-5 text-lg text-slate-500">Todos los planes incluyen configuración personalizada y soporte local.</p></Reveal>
    <div className="mt-16 grid gap-6 text-left md:grid-cols-3 md:items-center">{PLANS.map((p, i) => (
      <Reveal key={p.name} delay={i * 0.12} direction={i === 0 ? "left" : i === 2 ? "right" : "up"}>
        <Lift className={cn("relative rounded-3xl border bg-white p-9 transition-shadow duration-300", p.featured ? "border-brand shadow-2xl shadow-blue-600/25 ring-4 ring-brand/10 md:py-14" : "border-slate-200 hover:shadow-xl hover:shadow-blue-900/10")}>
          {p.featured && <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-brand px-4 py-1.5 text-[11px] font-bold text-white shadow-glow">MÁS ELEGIDO</span>}
          <h3 className="text-lg font-bold">{p.name}</h3><p className="mt-1 text-sm text-slate-500">{p.desc}</p>
          <p className="mt-8 text-6xl font-extrabold"><span className="text-base font-semibold">S/ </span>{p.price}<span className="text-base font-medium text-slate-400"> /mes</span></p>
          <WhatsAppButton variant={p.featured ? "primary" : "outline"} arrow={false} className="mt-8 w-full" />
          <ul className="mt-8 space-y-4 text-[15px] text-slate-600">{p.features.map(f => <li key={f} className="flex gap-3"><Check className="h-5 w-5 shrink-0 text-emerald-500" />{f}</li>)}</ul></Lift></Reveal>))}</div></div></section>);
}
