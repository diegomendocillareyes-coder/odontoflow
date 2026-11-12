import { Reveal } from "./motion";
import { WhatsAppButton } from "./WhatsAppButton";
export function FinalCta() {
  return (<section className="px-5 py-24 sm:px-8 lg:px-12"><Reveal className="mx-auto max-w-6xl rounded-3xl bg-brand px-6 py-20 lg:py-28 text-center text-white">
    <span className="rounded-full border border-white/30 px-3 py-1 text-[10px] font-bold tracking-wider">EMPIEZA HOY</span>
    <h2 className="mx-auto mt-5 max-w-xl text-4xl font-extrabold md:text-6xl">Tu próxima cita puede estar llegando ahora</h2>
    <p className="mx-auto mt-4 max-w-md text-blue-100">Descubre cómo OdontoFlow AI puede ayudarte a captar más pacientes y liberar a tu equipo.</p>
    <WhatsAppButton variant="white" className="mt-8" /></Reveal></section>);
}
