import type { Metadata } from "next";
import { Panel } from "@/components/bot/Panel";
export const metadata: Metadata = { title: "Panel de citas", robots: { index: false } };
export default function PanelPage() {
  return <Panel />;
}
