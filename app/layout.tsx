import type { Metadata, Viewport } from "next";
import "./globals.css";
import WhatsAppButton from "@/components/WhatsAppButton";
import ChatWidget from "@/components/ChatWidget";
import ScrollToTop from "@/components/ScrollToTop";
import JsonLd from "@/components/JsonLd";
import { MetaPixel } from "@/components/MetaPixel";
import { Analytics } from "@/components/Analytics";
import { ConsentBanner } from "@/components/ConsentBanner";
import SoloSitioPublico from "@/components/SoloSitioPublico";
import LanguageSync from "@/components/LanguageSync";
import SaltarContenido from "@/components/SaltarContenido";
import { inter, playfair } from "@/lib/fonts";
import { SITE_URL } from "@/lib/pricing";
import { BRAND } from "@/lib/brand";

const TITULO_DEFAULT =
  "Indexxel — Lanzamiento digital para emprendedores y pymes";
const DESCRIPCION_DEFAULT =
  "Lanza y haz crecer tu negocio en internet: página web, tienda online, asistente con IA o sistema de gestión, sin que tengas que saber de tecnología. Acompañamiento de la idea al lanzamiento, desde Colombia para el mundo.";

export const metadata: Metadata = {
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
        alt: `${BRAND.name} — Lanzamiento digital para emprendedores y pymes`,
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

export const viewport: Viewport = {
  themeColor: "#0F294E",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body
        className={`${inter.className} relative flex min-h-full flex-col bg-fondo text-tinta`}
      >
        {/* Antes de pintar: recupera el opt-in explícito de animaciones. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(localStorage.getItem("indexxel-motion")==="on")document.documentElement.dataset.motion="on"}catch(e){}',
          }}
        />
        <SaltarContenido />

        <div id="contenido" className="relative z-10 flex min-h-screen flex-col">
          {children}
        </div>

        {/* Widgets solo para el sitio público: se ocultan en /panel y /proyecto */}
        <SoloSitioPublico>
          <WhatsAppButton />
          <ChatWidget />
          <MetaPixel />
          <Analytics />
          <ConsentBanner />
        </SoloSitioPublico>

        <ScrollToTop />
        <LanguageSync />
        <JsonLd />
      </body>
    </html>
  );
}
