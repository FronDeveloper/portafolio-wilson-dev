import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contacto — Hagamos realidad tu próximo proyecto digital",
  description:
    "Cuéntanos qué necesitas: páginas web, tiendas online, software a medida, SaaS, aplicaciones, chatbots y automatizaciones. Respuesta en menos de 24 horas hábiles.",
  keywords: [
    "contratar desarrollador web colombia",
    "cotizar desarrollo de software colombia",
    "indexxel desarrollo de software",
    "desarrollo web a medida cotización",
  ],
  openGraph: {
    images: ["/og-indexxel.png"],
    title: "Contacto — Hagamos realidad tu próximo proyecto digital",
    description:
      "Cuéntanos qué necesitas y recibe una respuesta en menos de 24 horas hábiles. Desarrollo web, software y automatizaciones para tu negocio.",
    url: "/contact",
  },
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}