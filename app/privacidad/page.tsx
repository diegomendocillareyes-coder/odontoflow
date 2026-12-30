import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EMAIL } from "@/lib/site";
export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Qué datos guarda el bot de OdontoFlow y cómo pedir que se borren.",
  alternates: { canonical: "/privacidad" },
};
const sections = [
  ["Qué es OdontoFlow", "OdontoFlow AI es un proyecto de demostración. Clínica Sonrisa es una clínica ficticia y sus citas no son reales."],
  ["Qué datos guardamos", "Los mensajes que envías al bot, el nombre que le das, las citas de prueba que agendas y, si escribes por WhatsApp, tu número de teléfono."],
  ["Para qué los usamos", "Solo para responderte y mostrar cómo funciona el bot. No vendemos tus datos ni te enviamos publicidad."],
  ["Quién los procesa", "Supabase guarda los datos, Google Gemini genera las respuestas, Vercel aloja la web y Meta entrega los mensajes de WhatsApp. Google puede usar los mensajes para mejorar sus productos, así que no escribas datos personales ni de salud reales."],
];
export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl px-5 py-14">
        <h1 className="text-4xl font-extrabold">Política de privacidad</h1>
        <p className="mt-3 text-slate-500">Actualizada el 30 de diciembre de 2026.</p>
        {sections.map(([title, text]) => (
          <section key={title} className="mt-8"><h2 className="text-xl font-bold">{title}</h2><p className="mt-2 leading-7 text-slate-600">{text}</p></section>
        ))}
        <section className="mt-8"><h2 className="text-xl font-bold">Cómo borrar tus datos</h2>
          <p className="mt-2 leading-7 text-slate-600">Escribe a <a className="font-medium text-brand underline" href={`mailto:${EMAIL}`}>{EMAIL}</a> e indica el número o el nombre que usaste.</p></section>
      </main>
      <Footer />
    </>
  );
}
