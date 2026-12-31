"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Logo } from "./Logo";
import { WhatsAppButton } from "./WhatsAppButton";
import { cn } from "@/lib/utils";
const links = [["Beneficios", "/#beneficios"], ["Cómo funciona", "/#como-funciona"], ["Precios", "/#precios"], ["Clientes", "/#clientes"]];
export function Navbar() {
  const [s, setS] = useState(false);
  useEffect(() => { const f = () => setS(window.scrollY > 12); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  return (
    <motion.header initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn("sticky top-0 z-40 border-b transition-all duration-300", s ? "border-slate-200/60 bg-white/70 shadow-sm shadow-slate-900/5 backdrop-blur-xl backdrop-saturate-150" : "border-transparent bg-white/0")}>
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <Logo />
        <nav className="hidden gap-10 text-[15px] text-slate-500 md:flex">{links.map(([l, h]) => <Link key={l} href={h} className="transition-colors hover:text-navy">{l}</Link>)}</nav>
        <div className="flex items-center gap-5"><Link href="/panel/demo" className="hidden text-[15px] font-medium text-slate-600 transition-colors hover:text-navy xl:block">Ver panel</Link>
          <Link href="/chat" className="hidden text-[15px] font-medium text-slate-600 transition-colors hover:text-navy sm:block">Probar bot</Link>
          <WhatsAppButton arrow={false} className="!px-3 !py-2 text-xs sm:!px-5 sm:!py-2.5 sm:text-sm" /></div>
      </div></motion.header>);
}
