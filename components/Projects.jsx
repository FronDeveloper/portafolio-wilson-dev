"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import ProjectCard from "./ProjectCard";
import { PROYECTOS_CONTENIDO, getContenidoProyecto } from "@/lib/proyectos-contenido";
import { rutaLocalizada, TEXTOS } from "@/lib/i18n";
import { LineaAcento } from "./Reveal";

/**
 * Sección de soluciones / casos de éxito.
 * - En la home muestra una selección curada de 4 proyectos y un enlace al listado.
 * - En /projects (y /en/projects) muestra todos.
 * Las tarjetas hablan de resultados, sin jerga técnica.
 */
export default function Projects({
  headingLevel = "h2",
  locale = "es",
  limite = null,
  slugs = null,
  variante = "home",
}) {
  const Heading = headingLevel;
  const cardHeading = headingLevel === "h1" ? "h2" : "h3";
  const t = TEXTOS[locale].proyectos;

  const proyectos = slugs
    ? slugs
        .map((slug) => PROYECTOS_CONTENIDO.find((p) => p.slug === slug))
        .filter(Boolean)
    : limite
      ? PROYECTOS_CONTENIDO.slice(0, limite)
      : PROYECTOS_CONTENIDO;
  const mostrarVerTodos = Boolean(slugs || limite);
  const gridCols = slugs
    ? "sm:grid-cols-2 xl:grid-cols-4"
    : "sm:grid-cols-2 lg:grid-cols-3";

  const titulo = variante === "pagina" ? t.pageTitulo : t.homeTitulo;
  const acento = variante === "pagina" ? t.pageAcento : t.homeAcento;
  const verTodas = rutaLocalizada(locale, "/projects");

  return (
    <section
      id={variante === "pagina" ? undefined : "soluciones"}
      className="mx-auto w-full max-w-[1480px] px-6 py-16 md:px-10 lg:px-16 xl:px-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="mx-auto mb-12 max-w-3xl text-center"
      >
        <Heading className="mb-4 text-3xl font-bold md:text-4xl">
          {titulo}{" "}
          <span className="texto-gradiente-clara">{acento}</span>
        </Heading>
        <p className="mx-auto max-w-2xl text-tinta-suave">{t.subtitulo}</p>
        <LineaAcento className="mx-auto mt-5" />
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.14, delayChildren: 0.05 } },
        }}
        className={`grid items-stretch gap-7 ${gridCols} lg:gap-8`}
      >
        {proyectos.map((p) => {
          const c = getContenidoProyecto(p, locale);
          const esCaso = p.tipo === "caso";
          const liveLabel =
            esCaso || p.slug === "saberly" || p.slug === "rpg"
              ? t.verEnVivo
              : t.probarDemo;

          return (
            <ProjectCard
              key={p.slug}
              headingLevel={cardHeading}
              title={c.title}
              description={c.description}
              facts={c.facts}
              link={rutaLocalizada(locale, `/projects/${p.slug}`)}
              image={p.image}
              visualTheme={p.temaVisual}
              liveUrl={p.liveUrl}
              badge={{
                tipo: p.tipo,
                label: esCaso ? t.badgeCaso : t.badgeSolucion,
              }}
              incluyeLabel={t.incluye}
              liveLabel={liveLabel}
              detailLabel={esCaso ? t.verCaso : t.verDetalles}
            />
          );
        })}
      </motion.div>

      {mostrarVerTodos && (
        <div className="mt-10 text-center">
          <Link
            href={verTodas}
            className="inline-flex items-center gap-2 rounded-xl border border-borde px-6 py-3 text-sm font-semibold text-tinta transition hover:border-acento hover:text-acento"
          >
            {t.verTodas} →
          </Link>
        </div>
      )}
    </section>
  );
}
