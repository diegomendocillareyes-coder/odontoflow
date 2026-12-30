import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { incoming, validSignature, verification } from "../supabase/functions/bot/whatsapp.ts";

test("verifica la dirección solo con el token correcto", async () => {
  const url = (token: string) => new URL(`https://x.co/bot?hub.mode=subscribe&hub.verify_token=${token}&hub.challenge=123`);
  assert.equal(await verification(url("bueno"), "bueno").text(), "123");
  assert.equal(verification(url("malo"), "bueno").status, 403);
});

test("acepta solo avisos firmados por Meta", async () => {
  const raw = '{"texto":"¿Hay cita?"}';
  const signature = `sha256=${createHmac("sha256", "clave").update(raw).digest("hex")}`;
  assert.equal(await validSignature(raw, signature, "clave"), true);
  assert.equal(await validSignature(raw + " ", signature, "clave"), false);
  assert.equal(await validSignature(raw, signature, "otra"), false);
  assert.equal(await validSignature(raw, signature, ""), false);
  assert.equal(await validSignature(raw, "sha256=", "clave"), false);
});

test("lee los mensajes e ignora estados y reacciones", () => {
  const change = (value: object) => ({ entry: [{ changes: [{ field: "messages", value: { metadata: { phone_number_id: "9" }, ...value } }] }] });
  assert.deepEqual(incoming(change({ statuses: [{ id: "a", status: "read" }] })), []);
  assert.deepEqual(incoming({}), []);
  const messages = incoming(change({ messages: [
    { from: "51999999999", id: "1", type: "text", text: { body: " Hola " } },
    { from: "51999999999", id: "2", type: "reaction", reaction: {} },
    { from: "51999999999", id: "3", type: "audio", audio: {} },
  ] }));
  assert.deepEqual(messages[0], { contact: "51999999999", externalId: "1", phoneId: "9", text: "Hola" });
  assert.equal(messages.length, 2);
  assert.match(messages[1].text, /no puedes abrir/);
});
