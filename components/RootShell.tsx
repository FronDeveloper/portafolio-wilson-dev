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

/**
 * Cascarón HTML compartido por los layouts raíz de idioma.
 * El atributo lang se fija en el servidor según el grupo de rutas:
 * (es) -> "es", (en) -> "en".
 */
export default function RootShell({
  lang,
  children,
}: Readonly<{ lang: "es" | "en"; children: React.ReactNode }>) {
  return (
    <html
      lang={lang}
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
