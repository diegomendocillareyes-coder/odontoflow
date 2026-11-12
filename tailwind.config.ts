import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { brand: { DEFAULT: "#1d5cff", dark: "#0b1530", soft: "#eaf1ff" }, navy: "#070d1f" },
    fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
    boxShadow: { glow: "0 10px 30px -8px rgba(29,92,255,.45)" } } },
} satisfies Config;
