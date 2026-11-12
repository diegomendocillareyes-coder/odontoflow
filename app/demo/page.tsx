import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar"; import { Footer } from "@/components/Footer"; import { FinalCta } from "@/components/FinalCta";
import { DemoTabs } from "@/components/demo/DemoTabs";
export const metadata: Metadata = { title: "Demo visual del panel", description: "Explora cómo se ve OdontoFlow AI: resumen, WhatsApp, agenda, pacientes y configuración.", alternates: { canonical: "/demo" } };
export default function DemoPage() {
  return (<><Navbar /><main className="bg-slate-50 px-4 pt-14"><div className="mx-auto max-w-6xl"><h1 className="text-center text-4xl font-extrabold">Así se ve OdontoFlow AI por dentro</h1>
    <p className="mx-auto mt-3 max-w-xl text-center text-slate-500">Vista previa ilustrativa del panel. Los datos son de ejemplo.</p><DemoTabs /></div><FinalCta /></main><Footer /></>);
}
