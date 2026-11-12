"use client";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
const off = { up: { y: 40 }, left: { x: -56 }, right: { x: 56 }, fade: {} };
type R = { children: ReactNode; className?: string; direction?: keyof typeof off; delay?: number };
/** Fade + slide al entrar en pantalla (una sola vez). Respeta prefers-reduced-motion. */
export function Reveal({ children, className, direction = "up", delay = 0 }: R) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, ...off[direction] }} whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
  );
}
/** Tarjeta con elevación + escala suave al hover. */
export function Lift({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} whileHover={{ y: -8, scale: 1.02 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>{children}</motion.div>;
}
