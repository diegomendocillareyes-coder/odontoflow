import { handleMessage, type Llm, type Rpc } from "./agent.ts";
import { incoming, sendText, validSignature, verification, type WhatsAppMessage } from "./whatsapp.ts";

declare const EdgeRuntime: { waitUntil(promise: Promise<unknown>): void };

const env = (name: string) => Deno.env.get(name) ?? "";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: CORS });

const rpc: Rpc = async (name, args) => {
  const key = JSON.parse(env("SUPABASE_SECRET_KEYS")).default;
  const res = await fetch(`${env("SUPABASE_URL")}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`${name}: ${res.status} ${body}`);
  return body ? JSON.parse(body) : null;
};

// Gemini por defecto: tiene plan gratuito. Sirve cualquier API compatible con Chat Completions de OpenAI.
const llm: Llm = async (messages, tools) => {
  const res = await fetch(`${env("LLM_BASE_URL") || "https://generativelanguage.googleapis.com/v1beta/openai"}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env("LLM_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: env("LLM_MODEL") || "gemini-3.5-flash-lite", messages, tools }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) throw new Error(`Modelo: ${res.status} ${await res.text()}`);
  return (await res.json()).choices[0].message;
};

async function sameSecret(a: string, b: string): Promise<boolean> {
  const hash = async (s: string) =>
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [x, y] = [await hash(a), await hash(b)];
  return x.reduce((diff, byte, i) => diff | (byte ^ y[i]), 0) === 0;
}

async function answerWhatsApp({ phoneId, ...m }: WhatsAppMessage): Promise<void> {
  let reply: string | null;
  try {
    reply = await handleMessage(rpc, llm, { channel: "whatsapp", ...m });
  } catch (e) {
    console.error(e);
    reply = "No pude responder ahora. Escríbeme de nuevo en un momento, por favor.";
  }
  if (reply) await sendText(env("WHATSAPP_TOKEN"), phoneId, m.contact, reply).catch(console.error);
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const url = new URL(req.url);
  if (req.method === "GET" && url.searchParams.has("hub.mode")) {
    // No es un secreto: solo confirma la dirección. Los avisos se validan con su firma.
    return verification(url, env("WHATSAPP_VERIFY_TOKEN") || "odontoflow");
  }
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  const raw = await req.text();
  const signature = req.headers.get("x-hub-signature-256");
  if (signature !== null) {
    if (!(await validSignature(raw, signature, env("META_APP_SECRET")))) return json({ error: "No autorizado" }, 401);
    // Meta espera una respuesta rápida: se contesta ya y el bot sigue en segundo plano.
    EdgeRuntime.waitUntil((async () => {
      for (const m of incoming(JSON.parse(raw))) await answerWhatsApp(m);
    })());
    return new Response("ok");
  }

  let body: any = null;
  try {
    body = JSON.parse(raw);
  } catch { /* Se rechaza abajo. */ }
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const contact = typeof body?.contact === "string" ? body.contact : "";
  if (!text || text.length > 500) return json({ error: "Escribe un mensaje de hasta 500 caracteres." }, 400);

  // El chat web es público. n8n entra con la clave compartida.
  const secret = req.headers.get("x-bot-secret");
  if (secret !== null) {
    if (!env("BOT_SECRET") || !(await sameSecret(secret, env("BOT_SECRET")))) return json({ error: "No autorizado" }, 401);
    if (!/^\d{6,20}$/.test(contact) || typeof body.message_id !== "string") return json({ error: "Datos incompletos" }, 400);
  } else if (!UUID.test(contact)) {
    return json({ error: "Sesión inválida" }, 400);
  }

  try {
    const reply = await handleMessage(rpc, llm, secret !== null
      ? { channel: "whatsapp", contact, text, externalId: body.message_id }
      : { channel: "web", contact, text });
    return json({ reply });
  } catch (e) {
    console.error(e);
    return json({ error: "No pude responder ahora. Intenta de nuevo en un momento." }, 502);
  }
});
