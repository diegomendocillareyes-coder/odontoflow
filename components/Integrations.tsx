import { Reveal } from "./motion";
import { MessageCircle, Calendar, Wallet } from "lucide-react";
export function Integrations() {
  const items = [[MessageCircle, "WhatsApp Business"], [Calendar, "Google Calendar"], [Wallet, "Yape"], [Wallet, "Plin"]] as const;
  return (<section className="px-5 pb-28 sm:px-8 text-center"><Reveal><p className="text-xs font-semibold tracking-widest text-slate-400">SE INTEGRA CON LAS HERRAMIENTAS QUE YA USAS</p>
    <div className="mx-auto mt-6 flex max-w-4xl flex-wrap justify-center gap-x-12 gap-y-4 text-slate-500">{items.map(([I, t]) => <span key={t} className="flex items-center gap-2 text-lg font-medium"><I className="h-6 w-6" />{t}</span>)}</div></Reveal></section>);
}
