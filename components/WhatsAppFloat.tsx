"use client";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { WA_URL } from "@/lib/site";
export function WhatsAppFloat() {
  const r = useReducedMotion();
  if (["/chat", "/panel", "/panel/demo"].includes(usePathname())) return null; // Taparía el chat y las citas.
  return (
    <motion.a href={WA_URL} target="_blank" rel="noopener noreferrer" aria-label="Solicitar demo por WhatsApp"
      initial={{ opacity: 0, scale: 0.6, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 1.2, type: "spring", stiffness: 260, damping: 18 }}
      whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.96 }}
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3.5 text-sm font-semibold text-white shadow-xl shadow-green-600/30 sm:bottom-8 sm:right-8 sm:px-6">
      {!r && <motion.span aria-hidden className="absolute inset-0 -z-10 rounded-full bg-[#25D366]" animate={{ scale: [1, 1.4], opacity: [0.5, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }} />}
      <motion.span animate={r ? undefined : { rotate: [0, -14, 14, -10, 10, 0] }} transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 5 }}><MessageCircle className="h-6 w-6" /></motion.span>
      <span className="hidden sm:inline">Demo por WhatsApp</span></motion.a>);
}
