"use client";
import { useEffect, useState } from "react";
import { addDays, Agenda, startOf, today, type Appointment, type Message, type Source } from "./Panel";

// [días desde hoy, hora, minutos de duración, servicio, paciente, canal]
const SAMPLE: [number, string, number, string, string, "whatsapp" | "web"][] = [
  [-6, "10:00", 30, "Evaluación", "Rosa Huamán", "whatsapp"],
  [-4, "16:00", 60, "Limpieza dental", "Pedro Castro", "web"],
  [-2, "09:00", 90, "Endodoncia", "Elena Paredes", "whatsapp"],
  [0, "09:00", 60, "Limpieza dental", "María Torres", "whatsapp"],
  [0, "11:00", 30, "Evaluación", "Carlos Rojas", "web"],
  [0, "17:00", 90, "Endodoncia", "Andrea Vega", "whatsapp"],
  [1, "10:00", 90, "Blanqueamiento", "Lucía Mendoza", "whatsapp"],
  [1, "15:30", 60, "Limpieza dental", "Jorge Díaz", "whatsapp"],
  [2, "09:30", 30, "Evaluación", "Ana Valdivia", "web"],
  [3, "12:00", 60, "Limpieza dental", "Miguel Salas", "whatsapp"],
  [5, "16:00", 90, "Endodoncia", "Sofía Quispe", "whatsapp"],
  [8, "10:30", 30, "Evaluación", "Diana Flores", "web"],
];

function sampleSource(): Source {
  const appointments: Appointment[] = SAMPLE.flatMap(([offset, time, minutes, service, name, channel], i) => {
    const day = addDays(today(), offset);
    const weekday = new Date(day).getUTCDay();
    if (weekday === 0 || (weekday === 6 && time >= "12:00")) return []; // Domingos y sábados por la tarde no se atiende.
    const start = new Date(startOf(day).replace("00:00:00", `${time}:00`));
    return {
      id: String(i),
      starts_at: start.toISOString(),
      ends_at: new Date(+start + minutes * 60_000).toISOString(),
      status: offset === -4 ? "no_asistio" : +start < Date.now() ? "atendida" : offset === 2 ? "cancelada" : "confirmada",
      services: { name: service },
      patients: { id: String(i), name, channel, contact: channel === "whatsapp" ? `51 900 000 0${10 + i}` : "" },
    };
  });
  return {
    async appointments(from) {
      const [start, end] = [from, addDays(from, 7)].map((day) => Date.parse(startOf(day)));
      return appointments
        .filter((a) => Date.parse(a.starts_at) >= start && Date.parse(a.starts_at) < end)
        .map((a) => ({ ...a }));
    },
    async setStatus(id, status) {
      appointments.find((a) => a.id === id)!.status = status;
    },
    async messages(patientId) {
      const a = appointments.find((x) => x.id === patientId)!;
      const when = new Date(a.starts_at).toLocaleString("es-PE", { timeZone: "America/Lima", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
      const service = a.services.name.toLowerCase();
      return [
        ["user", `Hola, quisiera una cita para ${service}`],
        ["assistant", `¡Hola! Claro que sí. ¿Te sirve el ${when}? Si es así, dime tu nombre completo.`],
        ["user", `Sí, perfecto. Soy ${a.patients.name}`],
        ["assistant", `Listo, ${a.patients.name!.split(" ")[0]}. Tu cita de ${service} quedó confirmada: ${when}`],
      ].map(([role, content], id): Message => ({ id, role, content, created_at: a.starts_at }));
    },
  };
}

export function PanelDemo() {
  const [source, setSource] = useState<Source>();
  useEffect(() => setSource(sampleSource()), []); // Las fechas dependen del día de la visita, no del de la publicación.
  return source ? <Agenda source={source} /> : <p className="text-slate-500">Cargando…</p>;
}
