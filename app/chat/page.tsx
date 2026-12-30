import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Chat } from "@/components/bot/Chat";
export const metadata: Metadata = {
  title: "Prueba el bot de citas",
  description: "Conversa con la recepcionista virtual y agenda una cita de prueba.",
  alternates: { canonical: "/chat" },
};
export default function ChatPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-3xl font-extrabold">Agenda una cita con el bot</h1>
        <p className="mt-2 text-slate-500">
          Clínica Sonrisa es una clínica de ejemplo. La conversación se guarda, así que no escribas datos personales reales.
        </p>
        <Chat />
      </main>
    </>
  );
}
