"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { FaCheckCircle, FaArrowRight } from "react-icons/fa";
import SpotlightCard from "./SpotlightCard";

/**
 * Tarjeta de solución / caso de éxito.
 * Sin etiquetas de tecnologías ni "Demo funcional": solo el resultado,
 * lo que incluye y los enlaces para probarlo o conocer más.
 */
export default function ProjectCard({
  title,
  description,
  facts = [],
  link,
  image,
  liveUrl = null,
  badge = null,
  incluyeLabel = "Qué incluye",
  liveLabel = "Probar demo",
  detailLabel = "Ver detalles",
  headingLevel = "h3",
}) {
  const CardTitle = headingLevel;
  const projectHost = liveUrl
    ? (() => {
        try {
          return new URL(liveUrl).hostname.replace(/^www\./, "");
        } catch {
          return null;
        }
      })()
    : null;

  return (
    <SpotlightCard className="h-full rounded-2xl" maxTilt={2}>
      <motion.article
        variants={{
          hidden: { opacity: 0, y: 64, scale: 0.95 },
          visible: { opacity: 1, y: 0, scale: 1 },
        }}
        transition={{ type: "spring", stiffness: 180, damping: 22 }}
        className="flex h-full flex-col overflow-hidden rounded-2xl border border-borde bg-superficie transition hover:border-acento"
      >
        <Link href={link} className="block shrink-0" tabIndex={-1} aria-hidden="true">
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
            <motion.div
              variants={{ hidden: { opacity: 0, y: 12, scale: 1.02 }, visible: { opacity: 1, y: 0, scale: 1 } }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-full w-full overflow-hidden bg-white"
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 hover:scale-[1.02]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />
            </motion.div>
          </div>
        </Link>

        <div className="flex flex-1 flex-col p-6 2xl:p-7">
          {badge && (
            <span
              className={`mb-3 inline-flex w-fit rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                badge.tipo === "caso"
                  ? "bg-emerald-500/15 text-emerald-700"
                  : "bg-acento/10 text-acento"
              }`}
            >
              {badge.label}
            </span>
          )}
          <CardTitle className="text-xl font-semibold leading-snug text-tinta">
            <Link href={link} className="transition hover:text-acento">
              {title}
            </Link>
          </CardTitle>

          <p className="mt-3 text-sm leading-relaxed text-tinta-suave md:text-[15px]">
            {description}
          </p>

          {facts.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-tinta-suave">
                {incluyeLabel}
              </p>
              <ul className="space-y-2">
                {facts.map((f, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm leading-snug text-tinta"
                  >
                    <FaCheckCircle
                      className="mt-0.5 flex-shrink-0 text-acento"
                      aria-hidden="true"
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-borde/70 pt-4 text-sm">
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-acento hover:underline"
              >
                {liveLabel}
                {projectHost && <span className="font-normal text-tinta-suave"> · {projectHost}</span>}
                <FaArrowRight className="text-[10px]" aria-hidden="true" />
              </a>
            )}
            <Link
              href={link}
              className="inline-flex items-center gap-1 text-tinta underline transition hover:text-acento"
            >
              {detailLabel} <FaArrowRight className="text-[10px]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </motion.article>
    </SpotlightCard>
  );
}
