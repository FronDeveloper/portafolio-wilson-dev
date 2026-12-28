import Image from "next/image";
import Link from "next/link";
import Navbar from "./Navbar";
import Hero from "./Hero";
import Etapas from "./Etapas";
import Projects from "./Projects";
import HowIWork from "./HowIWork";
import SeccionPrecios from "./SeccionPrecios";
import Faq from "./Faq";
import Testimonios from "./Testimonios";
import Footer from "./Footer";
import SpotlightCard from "./SpotlightCard";
import Magnetic from "./MagneticButton";
import GlowSurface from "./GlowSurface";
import { SLUGS_PROYECTOS_DESTACADOS } from "@/lib/proyectos-contenido";
import { CONTACT_EMAIL, WHATSAPP_PHONE } from "@/lib/pricing";
import { rutaLocalizada, TEXTOS } from "@/lib/i18n";

/**
 * Home pública compartida por / (español) y /en (inglés).
 * El contenido de cada idioma vive en lib/i18n.ts y en los módulos de
 * servicios y proyectos.
 *
 * Orden pensado para el visitante: se reconoce en su etapa, ve proyectos
 * reales y prueba social, entiende cómo trabajamos y la inversión, conoce
 * al equipo y por qué confiar, resuelve dudas y da el siguiente paso.
 */
export default function HomePage({ locale = "es" }) {
  const t = TEXTOS[locale].home;
  const contacto = rutaLocalizada(locale, "/contact");
  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    t.ctaFinal.whatsappMensaje
  )}`;

  return (
    <main className="min-h-screen text-tinta">
      <Navbar locale={locale} />
      <Hero locale={locale} />

      {/* ETAPAS — 01 iniciar, 02 vender, 03 automatizar + acceso a 04 producto */}
      <Etapas locale={locale} />

      {/* PROYECTOS DESTACADOS — 4 piezas representativas, sin stack */}
      <Projects locale={locale} slugs={SLUGS_PROYECTOS_DESTACADOS} />

      {/* TESTIMONIOS — solo aparece cuando hay uno aprobado en lib/testimonios.ts */}
      <Testimonios locale={locale} />

      {/* CÓMO ACOMPAÑAMOS */}
      <HowIWork locale={locale} />

      {/* INVERSIÓN — moneda automática: Colombia ve COP, resto del mundo USD */}
      <SeccionPrecios locale={locale} />

      {/* DETRÁS DE INDEXXEL */}
      <section className="mx-auto w-full max-w-[1480px] px-6 py-20 md:px-10 lg:px-16 xl:px-20">
        <div className="rounded-2xl border border-borde bg-superficie p-8 md:p-12">
          <div className="mb-8 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-acento">
              {t.fundador.eyebrow}
            </p>
            <h2 className="text-3xl font-semibold">
              {t.fundador.tituloAntes}{" "}
              <span className="texto-gradiente-clara">
                {t.fundador.tituloAcento}
              </span>
            </h2>
          </div>
          <div className="grid items-center gap-10 md:grid-cols-2 lg:gap-16">
            <div className="space-y-4 text-base leading-relaxed text-tinta-suave lg:text-lg">
              {t.fundador.parrafos.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <p className="text-sm font-semibold text-tinta">
                {t.fundador.firma}
              </p>
            </div>
            <div className="relative mx-auto h-64 w-64 overflow-hidden rounded-2xl border border-acento/30 shadow-lg md:h-80 md:w-80 xl:h-96 xl:w-96">
              <Image
                src="/profile.jpg"
                alt={t.fundador.fotoAlt}
                fill
                sizes="(max-width: 768px) 256px, (max-width: 1280px) 320px, 384px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* DIFERENCIALES — 5 */}
      <section className="mx-auto w-full max-w-[1480px] px-6 py-16 md:px-10 lg:px-16 xl:px-20">
        <div className="mb-12 text-center">
          <h2 className="mb-3 text-3xl font-semibold">
            {t.diferenciadores.tituloAntes}{" "}
            <span className="texto-gradiente-clara">
              {t.diferenciadores.tituloAcento}
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-tinta-suave">
            {t.diferenciadores.subtitulo}
          </p>
        </div>
        <div className="grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-6 lg:gap-8">
          {t.diferenciadores.items.map((x, i) => (
            <SpotlightCard
              key={x.title}
              className={`h-full rounded-xl border border-borde bg-superficie p-6 hover:border-acento/40 lg:col-span-2 lg:p-7 ${
                i === 3 ? "lg:col-start-2" : ""
              } ${i === 4 ? "md:col-span-2 lg:col-span-2 lg:col-start-4" : ""}`}
            >
              <p className="mb-3 text-3xl" aria-hidden="true">
                {x.icon}
              </p>
              <h3 className="mb-2 text-lg font-semibold leading-snug text-tinta">
                {x.title}
              </h3>
              <p className="text-sm leading-relaxed text-tinta-suave md:text-[15px]">
                {x.desc}
              </p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* PREGUNTAS FRECUENTES — acordeón SEO-friendly con schema FAQPage */}
      <Faq locale={locale} />

      {/* CTA FINAL — tarjeta navy que conecta con el hero y el footer */}
      <section className="mx-auto w-full max-w-[1480px] px-6 py-16 md:px-10 lg:px-16 xl:px-20">
        <GlowSurface
          tone="navy"
          className="superficie-navy relative overflow-hidden rounded-2xl border border-white/10 p-8 text-center text-texto-claro md:p-12"
        >
          <div
            className="rejilla-navy pointer-events-none absolute inset-0"
            aria-hidden="true"
          />
          <div
            className="linea-gradiente absolute left-1/2 top-0 w-64 -translate-x-1/2"
            aria-hidden="true"
          />
          <h2 className="relative mb-3 text-3xl font-bold text-texto-claro md:text-4xl">
            {t.ctaFinal.titulo}
          </h2>
          <p className="relative mx-auto mb-8 max-w-xl text-sm text-texto-claro-suave md:text-base">
            {t.ctaFinal.texto}
          </p>
          <div className="relative flex flex-wrap justify-center gap-4">
            <Magnetic className="inline-block">
              <Link
                href={contacto}
                className="boton-gradiente inline-block rounded-xl px-8 py-3 font-semibold shadow-lg shadow-[#6366f1]/25 transition"
              >
                {t.ctaFinal.primario}
              </Link>
            </Magnetic>
            <Magnetic className="inline-block">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-xl border border-white/20 px-8 py-3 font-semibold transition hover:border-white/50 hover:bg-white/5 hover:text-white"
              >
                💬 {t.ctaFinal.whatsapp}
              </a>
            </Magnetic>
          </div>
          <p className="relative mt-5 text-xs text-texto-claro-suave">
            {t.ctaFinal.emailPrefijo}{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-[#8ab4ff] hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
        </GlowSurface>
      </section>

      <Footer locale={locale} />
    </main>
  );
}
