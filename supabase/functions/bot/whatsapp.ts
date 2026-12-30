// Conexión directa con la API de WhatsApp de Meta.

export type WhatsAppMessage = { contact: string; text: string; externalId: string; phoneId: string };

/** Meta comprueba la dirección una vez, al guardarla en su panel. */
export function verification(url: URL, token: string): Response {
  const q = url.searchParams;
  return q.get("hub.mode") === "subscribe" && q.get("hub.verify_token") === token
    ? new Response(q.get("hub.challenge") ?? "")
    : new Response("No autorizado", { status: 403 });
}

/** Meta firma cada aviso con la clave secreta de la app. */
export async function validSignature(raw: string, header: string, secret: string): Promise<boolean> {
  const hex = /^sha256=([0-9a-f]{64})$/.exec(header)?.[1];
  if (!secret || !hex) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"],
  );
  const signature = Uint8Array.from(hex.match(/../g)!, (byte) => parseInt(byte, 16));
  return await crypto.subtle.verify("HMAC", key, signature, encoder.encode(raw));
}

/** Un aviso puede traer varios mensajes, o solo estados de entrega. */
export function incoming(body: any): WhatsAppMessage[] {
  const changes = (body?.entry ?? []).flatMap((e: any) => e.changes ?? []);
  return changes.flatMap(({ value }: any) =>
    (value?.messages ?? [])
      .filter((m: any) => /^\d{6,20}$/.test(m.from ?? "") && !["reaction", "system", "unsupported"].includes(m.type))
      .map((m: any) => ({
        contact: m.from,
        externalId: m.id,
        phoneId: value.metadata.phone_number_id,
        text: (m.text?.body?.trim() || "(Envié un audio, imagen u otro archivo que no puedes abrir.)").slice(0, 500),
      })));
}

export async function sendText(token: string, phoneId: string, to: string, text: string): Promise<void> {
  const res = await fetch(`https://graph.facebook.com/v26.0/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: text } }),
  });
  if (!res.ok) throw new Error(`WhatsApp: ${res.status} ${await res.text()}`);
}
