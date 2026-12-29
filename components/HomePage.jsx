import Link from "next/link";
import Navbar from "./Navbar";
import Hero from "./Hero";
import Etapas from "./Etapas";
import Marquee from "./Marquee";
import Projects from "./Projects";
import HowIWork from "./HowIWork";
import SeccionPrecios from "./SeccionPrecios";
import ComoContratamos from "./ComoContratamos";
import Faq from "./Faq";
import Testimonios from "./Testimonios";
import Footer from "./Footer";
import SpotlightCard from "./SpotlightCard";
import Magnetic from "./MagneticButton";
import GlowSurface from "./GlowSurface";
import FounderPhoto from "./FounderPhoto";
import { LineaAcento, Reveal, Stagger, StaggerItem } from "./Reveal";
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

      {/* BANDA EN MOVIMIENTO — servicios concretos, solo CSS */}
      <Marquee locale={locale} />

      {/* PROYECTOS DESTACADOS — 4 piezas representativas, sin stack */}
      <Projects locale={locale} slugs={SLUGS_PROYECTOS_DESTACADOS} />

      {/* TESTIMONIOS — solo aparece cuando hay uno aprobado en lib/testimonios.ts */}
      <Testimonios locale={locale} />

      {/* CÓMO ACOMPAÑAMOS */}
      <HowIWork locale={locale} />

      {/* INVERSIÓN — moneda automática: Colombia ve COP, resto del mundo USD */}
      <SeccionPrecios locale={locale} />

      {/* CÓMO CONTRATAMOS — proceso, DIAN, contrato y documentos */}
      <section className="mx-auto w-full max-w-[1480px] px-6 py-16 md:px-10 lg:px-16 xl:px-20">
        <ComoContratamos locale={locale} className="mx-auto max-w-6xl" />
      </section>

      {/* DETRÁS DE INDEXXEL — equipo, método y capacidad */}
      <section className="mx-auto w-full max-w-[1480px] px-6 py-20 md:px-10 lg:px-16 xl:px-20">
        <div className="relative overflow-hidden rounded-2xl border border-borde bg-superficie p-8 md:p-12">
          <div
            className="animar-flotar pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-acento/10 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="animar-flotar-lento pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#a78bfa]/10 blur-3xl"
            aria-hidden="true"
          />

          <Reveal variant="blur" className="relative mb-10 text-center">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-acento">
              {t.fundador.eyebrow}
            </p>
            <h2 className="mx-auto max-w-3xl text-3xl font-semibold leading-tight">
              {t.fundador.tituloAntes}{" "}
              <span className="texto-gradiente-clara">
                {t.fundador.tituloAcento}
              </span>
            </h2>
            <LineaAcento className="mx-auto mt-5" />
          </Reveal>

          <div className="relative grid items-center gap-10 md:grid-cols-2 lg:gap-16">
            <Stagger
              className="space-y-4 text-base leading-relaxed text-tinta-suave lg:text-lg"
              step={0.14}
            >
              {t.fundador.parrafos.map((p) => (
                <StaggerItem key={p} as="p" variant="up">
                  {p}
                </StaggerItem>
              ))}
              <StaggerItem
                as="p"
                variant="fade"
                className="pt-1 text-sm font-semibold text-tinta"
              >
                {t.fundador.firma}
              </StaggerItem>
            </Stagger>

            <FounderPhoto src="/profile.jpg" alt={t.fundador.fotoAlt} />
          </div>
        </div>
      </section>

      {/* DIFERENCIALES — 5 */}
      <section className="mx-auto w-full max-w-[1480px] px-6 py-16 md:px-10 lg:px-16 xl:px-20">
        <Reveal variant="blur" className="mb-12 text-center">
          <h2 className="mb-3 text-3xl font-semibold">
            {t.diferenciadores.tituloAntes}{" "}
            <span className="texto-gradiente-clara">
              {t.diferenciadores.tituloAcento}
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-tinta-suave">
            {t.diferenciadores.subtitulo}
          </p>
          <LineaAcento className="mx-auto mt-5" />
        </Reveal>
        <Stagger
          className="grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8"
          step={0.1}
        >
          {t.diferenciadores.items.map((x) => (
            <StaggerItem key={x.title} variant="card" className="h-full">
              <SpotlightCard className="group h-full rounded-xl border border-borde bg-superficie p-6 hover:border-acento/40 lg:p-7">
                <p
                  className="mb-3 inline-block text-3xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transform-none motion-reduce:transition-none"
                  aria-hidden="true"
                >
                  {x.icon}
                </p>
                <h3 className="mb-2 text-lg font-semibold leading-snug text-tinta">
                  {x.title}
                </h3>
                <p className="text-sm leading-relaxed text-tinta-suave md:text-[15px]">
                  {x.desc}
                </p>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* PREGUNTAS FRECUENTES — acordeón SEO-friendly con schema FAQPage */}
      <Faq locale={locale} />

      {/* CTA FINAL — tarjeta navy que conecta con el hero y el footer */}
      <section className="mx-auto w-full max-w-[1480px] px-6 py-16 md:px-10 lg:px-16 xl:px-20">
        <Reveal variant="scale" amount={0.25}>
          <GlowSurface
            tone="navy"
            className="superficie-navy relative overflow-hidden rounded-2xl border border-white/10 p-8 text-center text-texto-claro md:p-12"
          >
            <div
              className="rejilla-navy pointer-events-none absolute inset-0"
              aria-hidden="true"
            />
            <div
              className="animar-flotar pointer-events-none absolute -left-16 top-10 h-56 w-72 rounded-full bg-[#4c9fff]/20 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="animar-flotar-lento pointer-events-none absolute -right-16 bottom-4 h-56 w-72 rounded-full bg-[#a78bfa]/20 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="linea-gradiente absolute left-1/2 top-0 w-64 -translate-x-1/2"
              aria-hidden="true"
            />
            <h2 className="relative mb-4 text-3xl font-bold text-texto-claro md:text-4xl">
              {t.ctaFinal.titulo}
            </h2>
            <LineaAcento oscuro className="relative mx-auto mb-5" />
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
        </Reveal>
      </section>

      <Footer locale={locale} />
    </main>
  );
}
