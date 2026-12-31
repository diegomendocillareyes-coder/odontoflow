import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { PanelDemo } from "@/components/bot/PanelDemo";
export const metadata: Metadata = {
  title: "Demo del panel de citas",
  description: "Mira la agenda y las conversaciones que ve la clínica, con datos ficticios.",
  alternates: { canonical: "/panel/demo" },
};
export default function PanelDemoPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-screen max-w-5xl px-4 py-8">
        <p className="mb-8 rounded-xl bg-brand-soft p-3 text-sm text-brand">
          Demo con pacientes ficticios. Puedes usar los botones: los cambios se borran al recargar la página.
        </p>
        <PanelDemo />
      </main>
    </>
  );
}
