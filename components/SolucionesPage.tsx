import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";
import SpotlightCard from "./SpotlightCard";
import Magnetic from "./MagneticButton";
import { LineaAcento, Reveal, Stagger, StaggerItem } from "./Reveal";
import {
  ETAPAS,
  getContenidoEtapa,
  getContenidoServicio,
  getServicio,
} from "@/lib/servicios";
import { rutaLocalizada, TEXTOS, type Locale } from "@/lib/i18n";

/**
 * Página de soluciones compartida por /servicios (ES) y /en/services (EN).
 * Agrupa la oferta por etapa del visitante: iniciar, vender, automatizar
 * y crear una plataforma o aplicación propia.
 */
export default function SolucionesPage({ locale = "es" }: { locale?: Locale }) {
  const t = TEXTOS[locale].soluciones;
  const contacto = rutaLocalizada(locale, "/contact");

  return (
    <main className="min-h-screen text-tinta">
      <Navbar locale={locale} />

      <section className="mx-auto w-full max-w-[1480px] px-6 pb-6 pt-16 md:px-10 md:pt-20 lg:px-16 xl:px-20">
        <Reveal variant="blur" className="mx-auto max-w-3xl text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-acento">
            {t.eyebrow}
          </p>
          <h1 className="mb-4 text-3xl font-bold md:text-4xl">
            {t.tituloAntes}{" "}
            <span className="texto-gradiente-clara">{t.tituloAcento}</span>
          </h1>
          <p className="text-tinta-suave">{t.subtitulo}</p>
          <LineaAcento className="mx-auto mt-5" />
        </Reveal>

        {/* Índice rápido de etapas */}
        <Reveal
          as="nav"
          variant="fade"
          delay={0.1}
          aria-label={t.eyebrow}
          className="mt-8 flex flex-wrap justify-center gap-2"
        >
          {ETAPAS.map((etapa) => {
            const c = getContenidoEtapa(etapa, locale);
            return (
              <a
                key={etapa.id}
                href={`#${c.ancla}`}
                className="rounded-full border border-borde bg-superficie px-4 py-1.5 text-xs font-semibold text-tinta transition hover:border-acento hover:text-acento"
              >
                {etapa.numero} · {c.nombre}
              </a>
            );
          })}
        </Reveal>
      </section>

      {ETAPAS.map((etapa) => {
        const c = getContenidoEtapa(etapa, locale);
        const servicios = etapa.servicios
          .map((slug) => getServicio(slug))
          .filter((s): s is NonNullable<typeof s> => Boolean(s));

        return (
          <section
            key={etapa.id}
            id={c.ancla}
            className="mx-auto w-full max-w-[1480px] scroll-mt-24 px-6 py-14 md:px-10 lg:px-16 xl:px-20"
          >
            <Reveal
              variant="up"
              className="mb-8 grid gap-6 rounded-2xl border border-borde bg-superficie p-6 md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-10"
            >
              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-acento">
                  <span aria-hidden="true">{etapa.icono}</span>
                  {t.numeroEtapa} {etapa.numero}
                </p>
                <h2 className="text-2xl font-bold leading-tight md:text-3xl">
                  {c.nombre}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-tinta-suave">
                  {c.titulo}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-tinta-suave">
                  {c.subtitulo}
                </p>
              </div>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-acento">
                    {TEXTOS[locale].home.etapas.idealPara}
                  </p>
                  <p className="mt-1 leading-relaxed text-tinta-suave">
                    {c.paraQuien}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-acento">
                    {TEXTOS[locale].home.etapas.logras}
                  </p>
                  <p className="mt-1 leading-relaxed text-tinta-suave">
                    {c.resultado}
                  </p>
                </div>
                <ul className="grid gap-1.5 pt-1">
                  {c.incluye.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-tinta-suave"
                    >
                      <span className="mt-0.5 text-acento" aria-hidden="true">
                        ✓
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Stagger
              className="grid items-stretch gap-6 md:grid-cols-2 lg:gap-8"
              step={0.14}
            >
              {servicios.map((servicio) => {
                const cs = getContenidoServicio(servicio, locale);
                return (
                  <StaggerItem key={servicio.slug} variant="card" className="h-full">
                  <SpotlightCard
                    className="flex h-full flex-col rounded-2xl border border-borde bg-superficie p-6 transition hover:border-acento lg:p-7"
                  >
                    <p className="text-2xl" aria-hidden="true">
                      {servicio.icono}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold leading-snug text-tinta">
                      {cs.nombre}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-tinta-suave md:text-[15px]">
                      {cs.tagline}
                    </p>
                    <ul className="mt-4 flex-1 space-y-2">
                      {cs.incluye.slice(0, 4).map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-sm text-tinta"
                        >
                          <span className="mt-0.5 text-acento" aria-hidden="true">
                            ✓
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={rutaLocalizada(locale, `/servicios/${servicio.slug}`)}
                      className="mt-6 inline-block text-sm font-semibold text-acento hover:underline"
                    >
                      {t.verSolucion} →
                    </Link>
                  </SpotlightCard>
                  </StaggerItem>
                );
              })}
            </Stagger>

            {etapa.complementos.length > 0 && (
              <Reveal variant="fade" className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
                <span className="text-tinta-suave">{t.verComplemento}:</span>
                {etapa.complementos.map((slug) => {
                  const s = getServicio(slug);
                  if (!s) return null;
                  const cs = getContenidoServicio(s, locale);
                  return (
                    <Link
                      key={slug}
                      href={rutaLocalizada(locale, `/servicios/${slug}`)}
                      className="rounded-full border border-borde bg-superficie px-3 py-1 text-xs font-semibold text-tinta transition hover:border-acento hover:text-acento"
                    >
                      {s.icono} {cs.nombre}
                    </Link>
                  );
                })}
              </Reveal>
            )}
          </section>
        );
      })}

      {/* CTA final */}
      <section className="mx-auto w-full max-w-[1480px] px-6 py-10 md:px-10 lg:px-16 xl:px-20">
        <Reveal
          variant="scale"
          className="rounded-2xl border border-acento/30 bg-gradient-to-r from-acento/10 via-superficie to-acento/10 p-8 text-center md:p-12"
        >
          <h2 className="mb-4 text-2xl font-bold md:text-3xl">
            {t.ctaTitulo}
          </h2>
          <LineaAcento className="mx-auto mb-4" />
          <p className="mx-auto mb-6 max-w-xl text-sm text-tinta-suave md:text-base">
            {t.ctaTexto}
          </p>
          <Magnetic className="inline-block">
            <Link
              href={contacto}
              className="inline-block rounded-xl bg-acento px-7 py-3 font-semibold text-white shadow-lg shadow-acento/20 transition hover:bg-acento-hover"
            >
              {t.ctaBoton}
            </Link>
          </Magnetic>
        </Reveal>
      </section>

      <Footer locale={locale} />
    </main>
  );
}
