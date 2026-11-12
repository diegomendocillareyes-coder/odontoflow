import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "OdontoFlow AI | Recepcionista virtual para clínicas dentales en Perú", template: "%s | OdontoFlow AI" },
  description: "Recepcionista virtual con IA para clínicas dentales: automatización de WhatsApp para odontología, agenda automática, recordatorios y reservas con Yape y Plin.",
  keywords: ["recepcionista virtual para clínicas dentales", "automatización WhatsApp odontología", "asistente IA para dentistas Perú", "chatbot para clínicas dentales", "agenda automática WhatsApp"],
  openGraph: { title: "OdontoFlow AI", description: "Tu recepcionista virtual para clínicas dentales en Perú.", locale: "es_PE", type: "website", siteName: "OdontoFlow AI" },
  alternates: { canonical: "/" },
};
const jsonLd = { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "OdontoFlow AI", applicationCategory: "BusinessApplication", operatingSystem: "Web", description: "Recepcionista virtual con IA para clínicas dentales en Perú.", offers: { "@type": "AggregateOffer", priceCurrency: "PEN", lowPrice: 199, highPrice: 699 } };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="es-PE" className={inter.variable}><body className="font-sans">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    {children}<WhatsAppFloat /></body></html>);
}
