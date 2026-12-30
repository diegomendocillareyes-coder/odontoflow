import Link from "next/link";
import { Mail, Linkedin, MessageCircle } from "lucide-react";
import { Logo } from "./Logo";
import { WA_URL, EMAIL, LINKEDIN } from "@/lib/site";
export function Footer() {
  const l = "flex items-center gap-2 hover:text-white";
  return (
    <footer className="bg-navy px-5 py-16 sm:px-8 lg:px-12 text-sm text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row">
        <div className="max-w-xs">
          <Logo light />
          <p className="mt-4">
            La recepcionista virtual con IA para clínicas dentales en Perú.
          </p>
        </div>
        <div className="space-y-3">
          <a
            className={l}
            href={WA_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
          <a className={l} href={`mailto:${EMAIL}`}>
            <Mail className="h-4 w-4" />
            {EMAIL}
          </a>
          <a
            className={l}
            href={LINKEDIN}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Linkedin className="h-4 w-4" />
            LinkedIn
          </a>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-6 text-xs">
        © {new Date().getFullYear()} OdontoFlow AI. Todos los derechos
        reservados.{" "}
        <Link href="/privacidad" className="underline hover:text-white">
          Política de privacidad
        </Link>
      </p>
    </footer>
  );
}
