export const WA_URL =
  "https://wa.me/51956230545?text=Hola,%20quiero%20una%20demo%20de%20OdontoFlow%20AI";
export const CTA = "Solicitar demo por WhatsApp";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://odontoflow.ai";
export const EMAIL = "diegovalentinomr@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/diego-mendocilla/";
export const PLANS = [
  {
    name: "Inicial",
    desc: "Para consultorios que buscan atender mejor.",
    price: 199,
    features: [
      "Hasta 500 conversaciones",
      "Agenda inteligente",
      "Recordatorios automáticos",
      "1 número de WhatsApp",
    ],
  },
  {
    name: "Profesional",
    desc: "Para clínicas que quieren crecer sin fricción.",
    price: 399,
    featured: true,
    features: [
      "Conversaciones ilimitadas",
      "Transcripción de audios",
      "Integración Google Calendar",
      "Yape y Plin",
      "Reportes básicos",
    ],
  },
  {
    name: "Clínica",
    desc: "Para centros con múltiples especialistas.",
    price: 699,
    features: [
      "Todo lo del Profesional",
      "Hasta 3 sedes",
      "Múltiples calendarios",
      "Flujos personalizados",
      "Soporte prioritario",
    ],
  },
];
