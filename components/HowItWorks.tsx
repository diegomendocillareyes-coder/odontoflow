import { Reveal } from "./motion";
const steps = [["Conecta tu WhatsApp", "Vinculamos el número de tu clínica de forma segura, sin cambiar tu canal actual."], ["Personaliza tu asistente", "Cargamos horarios, tratamientos, precios, sedes y las preguntas frecuentes."], ["Recibe citas confirmadas", "La IA atiende, agenda en tu calendario y envía recordatorios automáticamente."]];
export function HowItWorks() {
  return (<section id="como-funciona" className="px-5 py-28 text-center sm:px-8 lg:px-12 lg:py-36"><Reveal><p className="text-xs font-bold tracking-widest text-brand">SIMPLE DESDE EL PRIMER DÍA</p>
    <h2 className="mt-3 text-4xl font-extrabold md:text-6xl">Activa tu clínica en 3 pasos</h2>
    <p className="mx-auto mt-4 max-w-xl text-lg text-slate-500">Nos encargamos de la configuración para que empieces a recibir citas en menos de 24 horas.</p></Reveal>
    <div className="relative mx-auto mt-20 grid max-w-6xl gap-12 md:grid-cols-3"><div className="absolute left-[16%] right-[16%] top-7 hidden border-t border-dashed border-slate-300 md:block" />
      {steps.map(([t, d], i) => <Reveal key={t} delay={i * 0.15} className="group relative"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand text-lg font-bold text-white shadow-glow transition duration-300 group-hover:scale-110">0{i + 1}</span><h3 className="mt-6 text-xl font-bold">{t}</h3><p className="mx-auto mt-3 max-w-xs text-slate-500">{d}</p></Reveal>)}</div></section>);
}
