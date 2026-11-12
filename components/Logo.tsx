import { SmilePlus } from "lucide-react";
import Link from "next/link";
export function Logo({ light = false }: { light?: boolean }) {
  return (<Link href="/" className="flex items-center gap-2 font-bold">
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white shadow-glow"><SmilePlus className="h-5 w-5" /></span>
    <span className={light ? "text-white" : "text-navy"}>OdontoFlow <span className="text-brand">AI</span></span></Link>);
}
