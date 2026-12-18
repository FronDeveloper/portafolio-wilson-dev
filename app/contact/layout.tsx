import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contacto — Cotiza tu proyecto web",
  description:
    "¿Necesitas un sistema de gestión, e-commerce o aplicación web? Escríbenos y recibe una primera orientación en menos de 24 horas hábiles. Desarrollo de software a medida en Colombia.",
  keywords: [
    "contratar desarrollador web colombia",
    "cotizar desarrollo de software colombia",
    "indexxel desarrollo de software",
    "desarrollo web a medida cotización",
  ],
  openGraph: {
    images: ["/og-indexxel.png"],
    title: "Contacto — Cotiza tu proyecto web",
    description:
      "Cuéntanos tu idea y recibe una primera orientación en menos de 24 horas hábiles. Desarrollo web a medida en Colombia.",
    url: "/contact",
  },
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}