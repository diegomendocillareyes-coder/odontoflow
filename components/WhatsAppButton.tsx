"use client";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { WA_URL, CTA } from "@/lib/site";
import { cn } from "@/lib/utils";
type P = {
  variant?: "primary" | "outline" | "white";
  className?: string;
  label?: string;
  arrow?: boolean;
};
export function WhatsAppButton({
  variant = "primary",
  className,
  label = CTA,
  arrow = true,
}: P) {
  const v = {
    primary:
      "bg-brand text-white shadow-glow hover:bg-blue-700 hover:shadow-[0_16px_40px_-8px_rgba(29,92,255,.6)]",
    outline:
      "border border-slate-200 bg-white text-navy hover:border-brand/40 hover:bg-slate-50",
    white: "bg-white text-brand hover:bg-blue-50 hover:shadow-xl",
  }[variant];
  return (
    <motion.a
      href={WA_URL}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-[15px] font-semibold transition-[background,box-shadow,border-color] duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        v,
        className,
      )}
    >
      {label}
      {arrow && (
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      )}
    </motion.a>
  );
}
