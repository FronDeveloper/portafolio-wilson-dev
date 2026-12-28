import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import {
  IMAGEN_POR_SLUG,
  getContenidoEtapa,
  getContenidoServicio,
  getEtapa,
  getServicio,
} from "@/lib/servicios";
import {
  getContenidoProyecto,
  getProyectoContenido,
} from "@/lib/proyectos-contenido";
import {
  planParaTipo,
  formatearCOP,
  formatearUSD,
  SITE_URL,
} from "@/lib/pricing";
import { rutaLocalizada, TEXTOS, type Locale } from "@/lib/i18n";
import { Reveal, Stagger, StaggerItem } from "./Reveal";

/**
 * Detalle de una solución, compartido por /servicios/[slug] y
 * /en/services/[slug]. Explica el reto, qué incluye, para quién es,
 * referencia de precios, solución relacionada y preguntas frecuentes.
 * Incluye JSON-LD (BreadcrumbList + Service + FAQPage).
 */
export default function ServicioDetalle({
  slug,
  locale = "es",
}: {
  slug: string;
  locale?: Locale;
}) {
  const servicio = getServicio(slug);
  if (!servicio) notFound();

  const t = TEXTOS[locale].servicio;
  const c = getContenidoServicio(servicio, locale);
  const etapa = getEtapa(servicio.etapa);
  const ce = getContenidoEtapa(etapa, locale);

  const plan = planParaTipo(servicio.tipoCotizar);
  const precio =
    locale === "en"
      ? `${t.desde} ${formatearUSD(plan.desde.usd)} USD (${formatearCOP(
          plan.desde.cop
        )} COP)`
      : `${formatearCOP(plan.desde.cop)} COP (${formatearUSD(
          plan.desde.usd
        )} USD)`;
  const plazo = TEXTOS[locale].precios.plazos[plan.id];
  const soporte =
    plan.soporteMeses === 1
      ? t.soporteUnMes
      : t.soporteMeses(plan.soporteMeses);

  const solucionesHref = rutaLocalizada(locale, "/servicios");
  const detalleHref = rutaLocalizada(locale, `/servicios/${servicio.slug}`);
  const ctaHref =
    locale === "es"
      ? `/cotizar?tipo=${servicio.tipoCotizar}`
      : `${rutaLocalizada(locale, "/contact")}?tipo=${servicio.tipoCotizar}`;

  const proyectoRelacionado = servicio.proyecto
    ? getProyectoContenido(servicio.proyecto.link.replace("/projects/", ""))
    : null;
  const proyectoLocalizado = proyectoRelacionado
    ? getContenidoProyecto(proyectoRelacionado, locale)
    : null;
  const proyectoHref = servicio.proyecto
    ? rutaLocalizada(locale, servicio.proyecto.link)
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Indexxel",
            item: locale === "es" ? SITE_URL : `${SITE_URL}/en`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: TEXTOS[locale].nav.soluciones,
            item: `${SITE_URL}${solucionesHref}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: c.nombre,
            item: `${SITE_URL}${detalleHref}`,
          },
        ],
      },
      {
        "@type": "Service",
        name: c.nombre,
        description: c.descripcion,
        url: `${SITE_URL}${detalleHref}`,
        provider: {
          "@type": "Organization",
          name: "Indexxel",
          url: SITE_URL,
        },
      },
      {
        "@type": "FAQPage",
        inLanguage: locale === "en" ? "en" : "es-CO",
        mainEntity: c.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen text-tinta">
      <Navbar locale={locale} />

      <section className="mx-auto max-w-4xl px-6 py-14 md:px-10">
        <Link
          href={solucionesHref}
          className="mb-6 inline-block text-sm text-tinta-suave transition hover:text-acento"
        >
          ← {t.volver}
        </Link>

        <Reveal variant="blur">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <p className="text-3xl" aria-hidden="true">
              {servicio.icono}
            </p>
            <h1 className="text-3xl font-bold md:text-4xl">{c.nombre}</h1>
          </div>

          <p className="mb-3 inline-flex rounded-full border border-acento/25 bg-acento/5 px-3 py-1 text-xs font-semibold text-acento">
            {t.etapa} {etapa.numero} · {ce.nombre}
          </p>

          <p className="mt-3 text-lg leading-relaxed text-tinta-suave">
            {c.descripcion}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          <Reveal variant="left" amount={0.1}>
            <h2 className="mb-3 text-xl font-semibold">{t.reto}</h2>
            <p className="leading-relaxed text-tinta-suave">{c.problema}</p>

            <h2 className="mb-3 mt-10 text-xl font-semibold">{t.incluye}</h2>
            <ul className="space-y-2 text-tinta-suave">
              {c.incluye.map((i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-acento" aria-hidden="true">
                    ✓
                  </span>
                  <span>{i}</span>
                </li>
              ))}
            </ul>

            <h2 className="mb-3 mt-10 text-xl font-semibold">{t.publico}</h2>
            <p className="leading-relaxed text-tinta-suave">{c.publico}</p>
          </Reveal>

          <Reveal variant="right" delay={0.1} amount={0.1}>
            <div className="rounded-2xl border border-borde bg-superficie p-6 shadow-[var(--shadow-tarjeta)]">
              <h2 className="mb-4 text-xl font-semibold">{t.precios}</h2>
              <p className="mb-2 text-tinta-suave">
                {t.precioBase}: <strong className="text-tinta">{precio}</strong>
              </p>
              <p className="mb-2 text-tinta-suave">
                {t.plazo}: <strong className="text-tinta">{plazo}</strong>
              </p>
              <p className="mb-6 text-tinta-suave">
                {t.soporte}: <strong className="text-tinta">{soporte}</strong>
              </p>
              <Link
                href={ctaHref}
                className="inline-block rounded-xl bg-acento px-6 py-3 font-semibold text-white transition hover:bg-acento-hover"
              >
                {t.cta}
              </Link>
              <p className="mt-3 text-xs text-tinta-suave">{t.ctaNota}</p>
            </div>
          </Reveal>
        </div>

        {servicio.proyecto && proyectoLocalizado && proyectoHref && (
          <Reveal variant="up" className="mt-12 rounded-2xl border border-borde bg-superficie p-6">
            <h2 className="mb-4 text-xl font-semibold">{t.proyecto}</h2>
            <div className="flex flex-col gap-6 md:flex-row">
              <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl border border-borde md:w-48">
                <Image
                  src={IMAGEN_POR_SLUG[servicio.slug] || "/og-indexxel.png"}
                  alt={proyectoLocalizado.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 192px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-semibold">{proyectoLocalizado.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-tinta-suave">
                  {proyectoLocalizado.description}
                </p>
                <Link
                  href={proyectoHref}
                  className="mt-3 inline-block text-sm font-semibold text-acento hover:underline"
                >
                  {t.verProyecto} →
                </Link>
              </div>
            </div>
          </Reveal>
        )}

        <div className="mt-12">
          <Reveal as="h2" variant="up" className="mb-4 text-2xl font-semibold">
            {t.faq}
          </Reveal>
          <Stagger className="space-y-3" step={0.06} amount={0.05}>
            {c.faqs.map((f) => (
              <StaggerItem
                key={f.q}
                as="details"
                variant="up"
                duration={0.45}
                className="overflow-hidden rounded-xl border border-borde bg-superficie"
              >
                <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-tinta">
                  {f.q}
                </summary>
                <p className="px-5 pb-5 text-sm leading-relaxed text-tinta-suave">
                  {f.a}
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <Reveal variant="fade" className="mt-10 flex flex-wrap items-center gap-4">
          <Link
            href={`${solucionesHref}#${ce.ancla}`}
            className="text-sm font-semibold text-acento hover:underline"
          >
            {t.verOtraEtapa} →
          </Link>
          <Link
            href={solucionesHref}
            className="text-sm text-tinta-suave underline hover:text-acento"
          >
            {t.volver}
          </Link>
        </Reveal>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </section>

      <Footer locale={locale} />
    </main>
  );
}
