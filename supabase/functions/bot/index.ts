import { handleMessage, type Llm, type Rpc } from "./agent.ts";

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

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json({ error: "Método no permitido" }, 405);

  const body = await req.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const contact = typeof body?.contact === "string" ? body.contact : "";
  if (!text || text.length > 500) return json({ error: "Escribe un mensaje de hasta 500 caracteres." }, 400);

  // El chat web es público. WhatsApp entra solo por n8n, con la clave compartida.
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
