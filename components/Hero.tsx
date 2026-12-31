"use client";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, Play } from "lucide-react";
import Link from "next/link";
import { WhatsAppButton } from "./WhatsAppButton";
const ease = [0.22, 1, 0.36, 1] as const;
const up = (d: number) => ({
  initial: { opacity: 0, y: 32 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay: d, ease },
});
export function Hero() {
  const r = useReducedMotion();
  return (
    <section className="relative overflow-hidden px-5 pb-28 pt-20 text-center sm:px-8 md:pt-28 lg:pt-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px] bg-[radial-gradient(ellipse_at_top,#d3e2ff,transparent_70%)]" />
      <motion.span
        {...up(0)}
        className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-brand-soft px-4 py-1.5 text-sm font-semibold text-brand"
      >
        <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />
        Creado para clínicas dentales en Perú
      </motion.span>
      <motion.h1
        {...up(0.1)}
        className="mx-auto mt-8 max-w-5xl text-5xl font-extrabold leading-[1.02] sm:text-7xl lg:text-[5.5rem]"
      >
        Tu recepcionista virtual para{" "}
        <span className="text-brand">clínicas dentales</span>
      </motion.h1>
      <motion.p
        {...up(0.2)}
        className="mx-auto mt-8 max-w-2xl text-lg text-slate-500 sm:text-xl sm:leading-8"
      >
        Nunca pierdas un paciente por no responder WhatsApp. Atiende mensajes y
        audios 24/7, agenda citas y cobra reservas por Yape y Plin
        automáticamente.
      </motion.p>
      <motion.div
        {...up(0.3)}
        className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
      >
        <WhatsAppButton className="w-full !px-8 !py-4 text-base sm:w-auto" />
        <Link
          href="/chat"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-8 py-4 text-base font-semibold transition duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg sm:w-auto"
        >
          <Play className="h-4 w-4 text-brand" />
          Probar el bot
        </Link>
        <Link
          href="/panel/demo"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-8 py-4 text-base font-semibold transition duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg sm:w-auto"
        >
          <CalendarDays className="h-4 w-4 text-brand" />
          Ver el panel
        </Link>
      </motion.div>
      <motion.p {...up(0.4)} className="mt-5 text-sm text-slate-400">
        Sin tarjeta de crédito · Configuración en 24 horas
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 70, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.5, ease }}
        className="mx-auto mt-20 max-w-6xl"
      >
        <motion.div
          animate={r ? undefined : { y: [0, -10, 0] }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1.5,
          }}
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-[0_40px_100px_-30px_rgba(29,92,255,.35)]"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
            <i className="h-3 w-3 rounded-full bg-red-300" />
            <i className="h-3 w-3 rounded-full bg-yellow-300" />
            <i className="h-3 w-3 rounded-full bg-green-300" />
            <span className="mx-auto rounded-md border border-slate-100 px-14 py-1 text-xs text-slate-400">
              app.odontoflow.ai
            </span>
          </div>
          <div className="bg-slate-50 p-6 sm:p-8">
            <p className="text-sm text-slate-400">Miércoles, 14 de agosto</p>
            <p className="text-lg font-bold">Buenos días, Clínica Sonrisa</p>
            <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                ["Conversaciones", "1,248", "+18%"],
                ["Citas agendadas", "186", "+24%"],
                ["Horas ahorradas", "94 h", "+16%"],
                ["Ingresos potenciales", "S/ 38,400", "+31%"],
              ].map(([a, b, c], i) => (
                <motion.div
                  key={a}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 + i * 0.1, duration: 0.6 }}
                  className="rounded-2xl border border-slate-100 bg-white p-4"
                >
                  <p className="text-xs text-slate-400">{a}</p>
                  <p className="mt-1 text-xl font-bold">
                    {b}{" "}
                    <span className="text-xs font-medium text-emerald-500">
                      {c}
                    </span>
                  </p>
                </motion.div>
              ))}
            </div>
            <div className="mt-4 flex h-44 items-end gap-4 rounded-2xl border border-slate-100 bg-white p-5">
              {[35, 55, 45, 75, 65, 95, 80].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ delay: 1.2 + i * 0.08, duration: 0.8, ease }}
                  className="flex-1 rounded-t-lg bg-brand"
                />
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
