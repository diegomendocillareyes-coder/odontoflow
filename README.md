# OdontoFlow AI

Recepcionista virtual para clínicas dentales. Un bot con IA responde preguntas y agenda, mueve o cancela citas por chat web y WhatsApp. La clínica ve las citas y las conversaciones en un panel privado.

```
Chat web ───────────────┐
WhatsApp (o n8n) ───────┴→ bot (Supabase Edge Function) ⇄ modelo de IA
                                  │
                                  └→ PostgreSQL (Supabase) → panel web
```

## Características

- Bot que consulta horarios reales antes de ofrecerlos (`/chat`).
- La base de datos impide dos citas a la misma hora, aunque lleguen a la vez.
- Panel con inicio de sesión: solo el personal registrado ve los datos (`/panel`). Demo pública con datos ficticios en `/panel/demo`.
- Límites diarios de mensajes para controlar el gasto en IA.
- Diseño moderno y responsive.
- Interfaz enfocada en conversión de clientes.
- Integración con WhatsApp.
- Presentación de beneficios, planes y casos de uso.
- Optimizado para despliegue en Vercel.

## Tecnologías

- Next.js
- TypeScript
- Tailwind CSS
- React
- Supabase: PostgreSQL, Auth, RLS y Edge Functions
- n8n y WhatsApp Business API
- Gemini con llamadas a herramientas, mediante la API compatible con OpenAI

## Cómo ejecutarlo

Requiere Node.js 22.18 o superior.

```bash
npm install
npm test       # bot y base de datos, con un modelo simulado
npm run dev
```

`.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_KEY=sb_publishable_...
```

Aplica `supabase/migrations` y publica la función `supabase/functions/bot` sin verificación de JWT. Sus secretos:

| Secreto | Uso |
| --- | --- |
| `LLM_API_KEY` | Clave de Gemini, gratuita en [Google AI Studio](https://aistudio.google.com/apikey) |
| `LLM_BASE_URL` | Opcional. Otra API compatible con OpenAI, como `https://api.openai.com/v1` |
| `LLM_MODEL` | Opcional. Por defecto `gemini-3.5-flash-lite` |
| `META_APP_SECRET` | WhatsApp: clave secreta de la app de Meta |
| `WHATSAPP_TOKEN` | WhatsApp: token para enviar mensajes |
| `BOT_SECRET` | Solo con n8n: clave que n8n envía al bot |

**Panel:** crea el usuario en Supabase (Authentication → Users) y agrega su id a la tabla `staff`.

**WhatsApp:** en la app de Meta, usa `https://TU-PROYECTO.supabase.co/functions/v1/bot` como URL de devolución de llamada, `odontoflow` como token de verificación, y suscríbete a `messages`.

**WhatsApp con n8n (alternativa):** importa `n8n/whatsapp-bot.json` en n8n y cambia la URL del nodo "Bot de citas" por la de tu proyecto. Asigna las credenciales de WhatsApp y una de tipo Header Auth con nombre `x-bot-secret` y el valor de `BOT_SECRET`. Luego activa el flujo.

## Demo

🌐 https://odontoflow-one.vercel.app/


## Objetivo del proyecto

OdontoFlow nace como una propuesta para ayudar a clínicas dentales a mejorar su atención digital, reducir tiempos de respuesta y ofrecer una experiencia más moderna a sus pacientes.

## Autor

Diego Mendocilla
