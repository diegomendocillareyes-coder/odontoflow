import { MessageCircle, CalendarX, Inbox } from "lucide-react";
import { Reveal } from "./motion";

const items = [
  [MessageCircle, "Pacientes sin respuesta", "Muchos pacientes escriben fuera del horario de atención y terminan contactando otra clínica."],
  [CalendarX, "Cancelaciones de última hora", "Las citas no confirmadas generan espacios vacíos, menor ocupación y pérdida de ingresos."],
  [Inbox, "Recepción saturada", "El personal administrativo pierde horas respondiendo consultas repetitivas en WhatsApp."],
] as const;

export function Testimonials() {
  return (
    <section id="clientes" className="px-5 py-28 sm:px-8 lg:px-12 lg:py-36">
      <Reveal className="mx-auto max-w-7xl">
        <p className="text-xs font-bold tracking-widest text-brand">LO QUE FRENA A TU CLÍNICA</p>
        <h2 className="mt-3 text-4xl font-extrabold md:text-6xl">Problemas que resolvemos</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {items.map(([I, t, d]) => (
            <article
              key={t}
              className="rounded-3xl border border-slate-200 bg-white p-9 transition duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-2xl hover:shadow-blue-900/10"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-soft text-brand">
                <I className="h-6 w-6" />
              </span>
              <h3 className="mt-6 text-xl font-bold">{t}</h3>
              <p className="mt-3 text-lg leading-8 text-slate-600">{d}</p>
            </article>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
