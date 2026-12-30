import { createClient } from "@supabase/supabase-js";
// Valores públicos: los permisos los controla la base de datos (RLS).
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? "";
export const configured = Boolean(url && key);
export const BOT_URL = `${url}/functions/v1/bot`;
export const supabase = createClient(url || "http://localhost:54321", key || "sin-configurar");
