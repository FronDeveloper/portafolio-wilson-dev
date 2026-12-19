"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { FaCheckCircle, FaArrowRight } from "react-icons/fa";
import SpotlightCard from "./SpotlightCard";

export default function ProjectCard({
  title,
  description,
  problem,
  solution,
  tech,
  link,
  image,
  status = null,
  liveUrl = null,
  facts = [],
  headingLevel = "h3",
}) {
  const CardTitle = headingLevel;
  return (
    <SpotlightCard className="h-full rounded-2xl" maxTilt={2}>
      <motion.div
        variants={{
          hidden: { opacity: 0, y: 40 },
          visible: { opacity: 1, y: 0 },
        }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="h-full bg-superficie border border-borde rounded-2xl overflow-hidden hover:border-acento transition flex flex-col"
      >
        <Link href={link} className="block shrink-0">
          <div className="relative w-full aspect-video overflow-hidden cursor-pointer">
            <Image
              src={image}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
            {status && (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                <span className="text-amber-300 text-xs font-semibold px-3 py-1 rounded-full border border-amber-300/40">
                  {status}
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-tinta/40 opacity-0 hover:opacity-100 transition flex items-center justify-center">
              <span className="text-tinta text-sm">Ver caso de estudio</span>
            </div>
          </div>
        </Link>

        <div className="p-6 2xl:p-7 flex flex-col justify-between flex-1">
        <div>
          <CardTitle className="text-xl xl:text-2xl font-semibold text-acento leading-snug">
            {title}
          </CardTitle>

          <p className="text-tinta-suave mt-3 text-sm md:text-[15px] leading-relaxed">
            {description}
          </p>

          {/* Hechos verificables (antes: métricas no verificadas) */}
          {facts.length > 0 && (
            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-tinta-suave mb-2">
                Funcionalidades verificadas
              </p>
              <ul className="space-y-2">
                {facts.map((f, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm md:text-[15px] leading-snug text-tinta">
                    <FaCheckCircle className="text-acento flex-shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 text-sm md:text-[15px] leading-relaxed text-tinta-suave">
            <p>
              <span className="text-tinta font-medium">Problema:</span> {problem}
            </p>
            <p className="mt-2">
              <span className="text-tinta font-medium">Solución:</span> {solution}
            </p>
          </div>

          <div className="flex flex-wrap gap-1 mt-4">
            {tech.split(" / ").map((t, idx) => (
              <span key={idx} className="text-xs text-tinta bg-fondo px-2 py-1 rounded">
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-borde/70 flex flex-wrap items-center gap-x-5 gap-y-2">
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-acento hover:underline inline-flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              Ver en vivo <FaArrowRight className="text-[10px]" />
            </a>
          )}
          <Link href={link} className="text-sm text-tinta hover:text-acento underline inline-flex items-center gap-1">
            Caso de estudio <FaArrowRight className="text-[10px]" />
          </Link>
        </div>
        </div>
      </motion.div>
    </SpotlightCard>
  );
}
