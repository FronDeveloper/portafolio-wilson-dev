import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import {
  PROYECTOS_CONTENIDO,
  getContenidoProyecto,
  getProyectoContenido,
} from "@/lib/proyectos-contenido";
import { rutaLocalizada, TEXTOS, type Locale } from "@/lib/i18n";

/**
 * Detalle público de un proyecto / solución, compartido por
 * /projects/[slug] y /en/projects/[slug].
 * Sin stack ni etiquetas técnicas: reto, solución, qué incluye y CTA.
 */
export default function ProyectoDetalle({
  slug,
  locale = "es",
}: {
  slug: string;
  locale?: Locale;
}) {
  const proyecto = getProyectoContenido(slug);
  if (!proyecto) notFound();

  const t = TEXTOS[locale].proyectoDetalle;
  const c = getContenidoProyecto(proyecto, locale);
  const esCaso = proyecto.tipo === "caso";
  const esEnVivo =
    esCaso ||
    proyecto.slug === "saberly" ||
    proyecto.slug === "rpg" ||
    proyecto.slug === "fuzychat-ai";
  const liveLabel = esEnVivo ? t.verEnVivo : t.probarDemo;
  const contacto = rutaLocalizada(locale, "/contact");
  const proyectosHref = rutaLocalizada(locale, "/projects");
  const stageTheme = {
    azul: "bg-gradient-to-br from-blue-100 via-white to-cyan-100",
    oscuro: "bg-gradient-to-br from-slate-200 via-slate-100 to-rose-100",
    verde: "bg-gradient-to-br from-emerald-100 via-white to-lime-100",
    neutro: "bg-gradient-to-br from-slate-100 via-white to-slate-200",
  }[proyecto.temaVisual || "neutro"];
  const projectHost = proyecto.liveUrl
    ? (() => {
        try {
          return new URL(proyecto.liveUrl).hostname.replace(/^www\./, "");
        } catch {
          return null;
        }
      })()
    : null;

  const otros = PROYECTOS_CONTENIDO.filter(
    (p) => p.slug !== proyecto.slug && p.tipo === proyecto.tipo
  ).slice(0, 3);

  return (
    <main className="min-h-screen text-tinta">
      <Navbar locale={locale} />

      <section className="mx-auto max-w-4xl px-6 py-14 md:px-10">
        <Link
          href={proyectosHref}
          className="mb-6 inline-block text-sm text-tinta-suave transition hover:text-acento"
        >
          ← {t.volver}
        </Link>

        <span
          className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${
            esCaso
              ? "bg-emerald-500/15 text-emerald-700"
              : "bg-acento/10 text-acento"
          }`}
        >
          {esCaso ? t.badgeCaso : t.badgeSolucion}
        </span>

        <h1 className="mt-4 text-3xl font-bold md:text-4xl">{c.title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-tinta-suave">
          {c.description}
        </p>

        <div className={`relative mt-8 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-borde ${stageTheme} p-3 sm:p-5`}>
          <div className="pointer-events-none absolute inset-x-16 top-8 h-32 rounded-full bg-white/70 blur-3xl" />
          <div className="relative h-full w-full overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_18px_38px_rgba(15,23,42,0.16)]">
            <div className="flex h-9 items-center justify-between border-b border-slate-200 bg-white px-4">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              </div>
              {projectHost && (
                <span className="truncate text-[10px] font-medium tracking-wide text-slate-400">
                  {projectHost}
                </span>
              )}
            </div>
            <div className="relative h-[calc(100%-2.25rem)] w-full overflow-hidden bg-slate-50">
              <Image
                src={proyecto.image}
                alt={c.title}
                fill
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-contain object-top"
                priority
              />
            </div>
          </div>
        </div>
        {projectHost && (
          <p className="mt-3 text-center text-xs font-medium tracking-wide text-tinta-suave">
            {esCaso ? (locale === "en" ? "Live project" : "Proyecto publicado") : (locale === "en" ? "Product preview" : "Vista del producto")} · {projectHost}
          </p>
        )}

        {proyecto.gallery && proyecto.gallery.length > 0 && (
          <section className="mt-10" aria-labelledby="galeria-proyecto">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h2 id="galeria-proyecto" className="text-xl font-semibold">
                  {locale === "en" ? "A closer look" : "Así se ve por dentro"}
                </h2>
                <p className="mt-1 text-sm text-tinta-suave">
                  {locale === "en"
                    ? "Real screens from the product, presented in context."
                    : "Pantallas reales del producto, presentadas en contexto."}
                </p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {proyecto.gallery.map((src, index) => (
                <div
                  key={src}
                  className="overflow-hidden rounded-xl border border-borde bg-slate-100 p-2 shadow-sm"
                >
                  <div className="relative aspect-video overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <Image
                      src={src}
                      alt={`${c.title} ${locale === "en" ? "screen" : "pantalla"} ${index + 1}`}
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-contain object-top"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-borde bg-superficie p-6">
            <h2 className="mb-3 text-xl font-semibold">{t.reto}</h2>
            <p className="leading-relaxed text-tinta-suave">{c.problem}</p>
          </div>
          <div className="rounded-2xl border border-borde bg-superficie p-6">
            <h2 className="mb-3 text-xl font-semibold">{t.solucion}</h2>
            <p className="leading-relaxed text-tinta-suave">{c.solution}</p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-borde bg-superficie p-6">
          <h2 className="mb-4 text-xl font-semibold">{t.incluye}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {c.facts.map((f) => (
              <li key={f} className="flex items-start gap-2 text-tinta">
                <span className="mt-0.5 text-acento" aria-hidden="true">
                  ✓
                </span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          {proyecto.liveUrl && (
            <a
              href={proyecto.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-xl bg-acento px-6 py-3 font-semibold text-white transition hover:bg-acento-hover"
            >
              {liveLabel} →
            </a>
          )}
          <Link
            href={contacto}
            className="inline-block rounded-xl border border-borde px-6 py-3 font-semibold transition hover:border-acento hover:text-acento"
          >
            {t.ctaBoton}
          </Link>
        </div>

        <div className="mt-14 rounded-2xl border border-acento/30 bg-gradient-to-r from-acento/10 via-superficie to-acento/10 p-8 text-center md:p-10">
          <h2 className="mb-3 text-2xl font-bold md:text-3xl">{t.ctaTitulo}</h2>
          <p className="mx-auto mb-6 max-w-xl text-sm text-tinta-suave md:text-base">
            {t.ctaTexto}
          </p>
          <Link
            href={contacto}
            className="inline-block rounded-xl bg-acento px-7 py-3 font-semibold text-white shadow-lg shadow-acento/20 transition hover:bg-acento-hover"
          >
            {t.ctaBoton}
          </Link>
        </div>

        {otros.length > 0 && (
          <div className="mt-14">
            <h2 className="mb-4 text-xl font-semibold">{t.otros}</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {otros.map((p) => {
                const cp = getContenidoProyecto(p, locale);
                return (
                  <Link
                    key={p.slug}
                    href={rutaLocalizada(locale, `/projects/${p.slug}`)}
                    className="rounded-xl border border-borde bg-superficie p-4 text-sm font-semibold text-tinta transition hover:border-acento hover:text-acento"
                  >
                    {cp.title} →
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <Footer locale={locale} />
    </main>
  );
}
