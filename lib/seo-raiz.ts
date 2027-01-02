import type { Metadata, Viewport } from "next";
import { SITE_URL } from "@/lib/pricing";
import { BRAND } from "@/lib/brand";

/**
 * Metadatos raíz compartidos por los dos layouts de idioma:
 *  - app/(es)/layout.tsx -> <html lang="es">
 *  - app/(en)/layout.tsx -> <html lang="en">
 *
 * Cada página aporta su title/description/alternates propios (ES/EN).
 */

export const TITULO_DEFAULT =
  "Indexxel - Lanzamiento digital para emprendedores y pymes";
export const DESCRIPCION_DEFAULT =
  "Lanza y haz crecer tu negocio en internet: página web, tienda online, asistente con IA o sistema de gestión, sin que tengas que saber de tecnología. Acompañamiento de la idea al lanzamiento, desde Colombia para el mundo.";

export const metadataRaiz: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITULO_DEFAULT,
    template: `%s | ${BRAND.name}`,
  },
  description: DESCRIPCION_DEFAULT,
  keywords: [
    "lanzar mi negocio en internet",
    "página web para emprendedores",
    "página web para pymes",
    "tienda online para vender",
    "asistente con inteligencia artificial para negocios",
    "automatizar mi negocio",
    "diseño web colombia",
    "desarrollo web medellín",
    "página web para emprendimientos 2027",
    "lanzamiento digital pymes",
    "indexxel",
  ],
  authors: [{ name: BRAND.name, url: SITE_URL }],
  creator: BRAND.name,
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: `${SITE_URL}/`,
    siteName: BRAND.name,
    title: TITULO_DEFAULT,
    description: DESCRIPCION_DEFAULT,
    images: [
      {
        url: "/og-indexxel.png",
        width: 1200,
        height: 630,
        alt: `${BRAND.name} - Lanzamiento digital para emprendedores y pymes`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO_DEFAULT,
    description: DESCRIPCION_DEFAULT,
    images: ["/og-indexxel.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  verification: {
    google: "J2D9fhF-07xUjupnLJnm7QjZMsDwrmSORoJmaVK91cA",
  },
  manifest: "/site.webmanifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewportRaiz: Viewport = {
  themeColor: "#0F294E",
  colorScheme: "light",
};
