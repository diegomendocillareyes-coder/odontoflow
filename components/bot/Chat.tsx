"use client";
import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { BOT_URL, configured } from "@/lib/supabase";
import { cn } from "@/lib/utils";

type Message = { from: "bot" | "me"; text: string };
const HELLO: Message = { from: "bot", text: "¡Hola! Soy la recepcionista virtual de Clínica Sonrisa. ¿En qué te ayudo?" };
const IDEAS = ["¿Cuánto cuesta una limpieza?", "Quiero una cita para mañana", "¿Qué horarios atienden?"];

export function Chat() {
  const session = useRef("");
  const end = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState([HELLO]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // La sesión vive en la pestaña: al recargar sigue siendo el mismo paciente.
  useEffect(() => {
    session.current = sessionStorage.getItem("odontoflow") ?? crypto.randomUUID();
    sessionStorage.setItem("odontoflow", session.current);
  }, []);
  useEffect(() => {
    if (messages.length > 1) end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, busy]);

  async function send(value: string) {
    const message = value.trim();
    if (!message || busy) return;
    setBusy(true);
    setError("");
    setText("");
    setMessages((m) => [...m, { from: "me", text: message }]);
    try {
      const res = await fetch(BOT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact: session.current, text: message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages((m) => [...m, { from: "bot", text: data.reply }]);
    } catch (e) {
      // Devuelve el texto al campo para poder reenviarlo.
      setMessages((m) => m.slice(0, -1));
      setText(message);
      setError(e instanceof Error && !(e instanceof TypeError) && e.message ? e.message : "No hay conexión con el bot. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  if (!configured) return <p className="mt-8 rounded-xl bg-slate-50 p-5">El bot aún no está conectado.</p>;
  return (
    <section className="mt-6 flex h-[max(360px,calc(100dvh-20rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-xl">
      <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {messages.map((m, i) => (
          <p key={i} className={cn("w-fit max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[15px]", m.from === "me" ? "ml-auto bg-brand text-white" : "bg-white shadow-sm")}>
            {m.text}
          </p>
        ))}
        {busy && <p className="w-fit rounded-2xl bg-white px-4 py-2.5 text-[15px] text-slate-500 shadow-sm">Escribiendo…</p>}
        {messages.length === 1 && !busy && (
          <div className="flex flex-wrap gap-2 pt-2">
            {IDEAS.map((t) => (
              <button key={t} onClick={() => send(t)} className="rounded-full border border-brand/30 bg-white px-4 py-2 text-sm font-medium text-brand hover:bg-brand-soft">{t}</button>
            ))}
          </div>
        )}
        <div ref={end} />
      </div>
      {error && <p role="alert" className="bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 border-t border-slate-200 bg-white p-3">
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} aria-label="Tu mensaje" placeholder="Escribe tu mensaje"
          className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-base outline-none focus:border-brand" />
        <button disabled={busy || !text.trim()} aria-label="Enviar" className="grid h-12 w-12 place-items-center rounded-xl bg-brand text-white disabled:opacity-40"><Send className="h-5 w-5" /></button>
      </form>
    </section>
  );
}
