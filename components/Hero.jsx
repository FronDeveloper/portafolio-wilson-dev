"use client";

import { Fragment, useRef } from "react";
import { motion } from "framer-motion";
import { FaLinkedin, FaGithub, FaWhatsapp, FaCheck } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import Link from "next/link";
import { CONTACT_EMAIL, WHATSAPP_PHONE } from "@/lib/pricing";
import { rutaLocalizada, TEXTOS } from "@/lib/i18n";
import Magnetic from "./MagneticButton";
import GridWorm from "./GridWorm";
import { EASE } from "./Reveal";
import { movimientoPermitido, useMovimientoPermitido } from "@/lib/motion";

/**
 * Hero sobre ancla navy. Habla en lenguaje de negocio:
 * lanzar y hacer crecer el emprendimiento o pyme en 2027, sin tecnicismos.
 */
export default function Hero({ locale = "es" }) {
  const heroRef = useRef(null);
  const reduce = !useMovimientoPermitido();
  const t = TEXTOS[locale].hero;
  const palabrasAntes = t.tituloAntes.split(" ");
  const palabrasAcento = t.tituloAcento.split(" ");

  // Foco de luz que sigue al cursor sobre la rejilla navy (solo ratón).
  const handleSpotMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = heroRef.current;
    if (!el) return;
    if (!movimientoPermitido()) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${(e.clientX - rect.left).toFixed(0)}px`);
    el.style.setProperty("--spot-y", `${(e.clientY - rect.top).toFixed(0)}px`);
    if (el.dataset.spot !== "on") el.dataset.spot = "on";
  };

  const handleSpotLeave = () => {
    const el = heroRef.current;
    if (el) el.dataset.spot = "off";
  };

  const entrada = (delay, y = 28) =>
    reduce
      ? { initial: false, animate: { opacity: 1 }, transition: { duration: 0 } }
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.65, ease: EASE },
        };

  const contacto = rutaLocalizada(locale, "/contact");
  const soluciones = rutaLocalizada(locale, "/servicios");
  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    t.whatsappMensaje
  )}`;

  return (
    <section
      ref={heroRef}
      onPointerMove={handleSpotMove}
      onPointerLeave={handleSpotLeave}
      onPointerCancel={handleSpotLeave}
      className="superficie-navy relative overflow-hidden text-texto-claro"
    >
      {/* Rejilla tenue, como la de las portadas */}
      <div className="rejilla-navy pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Foco de luz que sigue al cursor */}
      <div className="hero-spot pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Gusano que recorre la rejilla (se dibuja en canvas) */}
      <GridWorm />

      {/* Halos flotantes extra (muy tenues, dan profundidad) */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-[#4c9fff]/[0.08] blur-3xl" />
        <div className="absolute bottom-1/5 right-1/5 h-80 w-80 rounded-full bg-[#a78bfa]/[0.08] blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto grid max-w-[1480px] items-center gap-12 px-6 py-16 md:px-10 md:py-20 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-14 lg:px-16 xl:px-20 xl:py-24">
        {/* COLUMNA IZQUIERDA */}
        <div className="max-w-3xl">
          <motion.div {...entrada(0, 20)} className="mb-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 backdrop-blur-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold text-emerald-300">
                {t.badge}
              </span>
            </div>
          </motion.div>

          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight md:text-5xl xl:text-6xl">
            {palabrasAntes.map((palabra, i) => (
              <Fragment key={`antes-${i}`}>
                <span className="inline-block overflow-hidden pb-[0.12em] align-bottom [margin-bottom:-0.12em]">
                  <motion.span
                    initial={reduce ? { y: 0, opacity: 1 } : { y: "115%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { delay: 0.08 + i * 0.055, duration: 0.8, ease: EASE }
                    }
                    className="inline-block"
                  >
                    {palabra}
                  </motion.span>
                </span>{" "}
              </Fragment>
            ))}
            {palabrasAcento.map((palabra, i) => (
              <Fragment key={`acento-${i}`}>
                <span className="inline-block overflow-hidden pb-[0.12em] align-bottom [margin-bottom:-0.12em]">
                  <motion.span
                    initial={reduce ? { y: 0, opacity: 1 } : { y: "115%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : {
                            delay: 0.08 + (palabrasAntes.length + i) * 0.055,
                            duration: 0.8,
                            ease: EASE,
                          }
                    }
                    className="texto-gradiente inline-block"
                  >
                    {palabra}
                  </motion.span>
                </span>{" "}
              </Fragment>
            ))}
          </h1>

          <motion.p
            {...entrada(0.45, 36)}
            className="mt-6 max-w-2xl text-lg leading-relaxed text-texto-claro-suave md:text-xl"
          >
            {t.subtitulo}
          </motion.p>

          {/* Botones */}
          <motion.div {...entrada(0.55, 36)} className="mt-8 flex flex-wrap gap-3">
            <Magnetic className="inline-block">
              <Link
                href={contacto}
                className="boton-gradiente inline-block rounded-xl px-6 py-3.5 font-semibold shadow-lg shadow-[#6366f1]/25 transition hover:scale-105 transform"
              >
                {t.ctaPrimario}
              </Link>
            </Magnetic>
            <Magnetic className="inline-block">
              <Link
                href={soluciones}
                className="inline-block rounded-xl border border-white/20 px-6 py-3.5 font-semibold transition hover:scale-105 hover:border-white/50 hover:bg-white/5 transform"
              >
                {t.ctaSecundario}
              </Link>
            </Magnetic>
          </motion.div>

          <motion.div
            {...entrada(0.68, 16)}
            className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
          >
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[#7ee2a8] transition hover:text-white"
            >
              <FaWhatsapp aria-hidden="true" /> {t.whatsapp}
            </a>
          </motion.div>

          {/* Chips de etapas */}
          <motion.div {...entrada(0.78, 28)} className="mt-8 flex flex-wrap gap-2">
            {t.chips.map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs text-texto-claro transition hover:border-white/40 hover:bg-white/10"
              >
                {chip.label}
              </Link>
            ))}
          </motion.div>

          {/* KPIs */}
          <motion.div
            {...entrada(0.9, 28)}
            className="mt-9 grid max-w-2xl gap-4 sm:grid-cols-3"
          >
            {t.kpis.map((k) => (
              <div key={k.label} className="border-l border-white/15 pl-4">
                <p className="texto-gradiente text-xl font-bold md:text-2xl">
                  {k.value}
                </p>
                <p className="mt-1 text-xs leading-snug text-texto-claro-suave">
                  {k.label}
                </p>
              </div>
            ))}
          </motion.div>

          {/* Redes + marca */}
          <motion.div
            {...entrada(1.02, 16)}
            className="mt-9 flex flex-wrap items-center justify-between gap-4"
          >
            <p className="text-xs text-texto-claro-suave">{t.marcaPie}</p>
            <div className="flex items-center gap-4 text-lg text-texto-claro-suave">
              <a
                href="https://www.linkedin.com/in/wilson-valencia-939069408/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.linkedinAria}
                className="transition hover:scale-110 hover:text-white transform"
              >
                <FaLinkedin aria-hidden="true" />
              </a>
              <a
                href="https://github.com/FronDeveloper"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.githubAria}
                className="transition hover:scale-110 hover:text-white transform"
              >
                <FaGithub aria-hidden="true" />
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                aria-label={t.emailAria}
                className="transition hover:scale-110 hover:text-white transform"
              >
                <MdEmail aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>

        {/* COLUMNA DERECHA: panel ilustrativo del lanzamiento */}
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, x: 48, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={reduce ? { duration: 0 } : { delay: 0.25, duration: 0.9, ease: EASE }}
          className="relative mx-auto w-full max-w-xl lg:max-w-none"
        >
          <div className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-[#4c9fff]/15 via-transparent to-[#a78bfa]/15 blur-2xl" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/[0.06] p-5 shadow-2xl shadow-black/30 backdrop-blur-md md:p-7">
            <div className="linea-gradiente absolute left-0 right-0 top-0 opacity-80" aria-hidden="true" />
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-texto-claro-suave">
                {t.panel.etiqueta}
              </p>
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-white/20" />
                <span className="h-2 w-2 rounded-full bg-white/20" />
                <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
              </span>
            </div>
            <p className="mt-2 text-xl font-bold text-texto-claro md:text-2xl">
              {t.panel.titulo}
            </p>

            <motion.div
              className="mt-6 space-y-3"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: reduce
                    ? {}
                    : { delayChildren: 0.6, staggerChildren: 0.14 },
                },
              }}
            >
              {t.panel.items.map((item) => (
                <motion.div
                  key={item.numero}
                  variants={{
                    hidden: reduce ? { opacity: 1 } : { opacity: 0, x: 28 },
                    visible: { opacity: 1, x: 0 },
                  }}
                  transition={reduce ? { duration: 0 } : { duration: 0.55, ease: EASE }}
                  className="flex items-start gap-4 rounded-2xl border border-white/10 bg-navy-950/45 p-4 transition hover:border-white/25"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4c9fff]/25 to-[#a78bfa]/25 text-sm font-bold text-white">
                    {item.numero}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-texto-claro">
                        {item.titulo}
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        <FaCheck aria-hidden="true" className="text-[8px]" />
                        {item.estado}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-texto-claro-suave">
                      {item.descripcion}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-texto-claro-suave">
              {t.panel.pie}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
