"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { WHATSAPP_PHONE } from "@/lib/pricing";
import { rutaLocalizada, TEXTOS } from "@/lib/i18n";
import { LineaAcento, Reveal, Stagger, StaggerItem } from "./Reveal";

/**
 * Cómo acompañamos al visitante: 4 pasos simples, sin tecnicismos.
 * Localizado ES / EN.
 */
export default function HowIWork({ locale = "es" }) {
  const [active, setActive] = useState(null);
  const t = TEXTOS[locale].proceso;
  const pasos = t.pasos;
  const contacto = rutaLocalizada(locale, "/contact");
  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    t.whatsappMensaje
  )}`;

  return (
    <section
      id="proceso"
      className="mx-auto w-full max-w-[1480px] px-6 py-20 md:px-10 lg:px-16 xl:px-20"
    >
      <Reveal variant="blur" className="mb-14 text-center">
        <h2 className="mb-3 text-3xl font-bold md:text-4xl">
          {t.tituloAntes}{" "}
          <span className="texto-gradiente-clara">{t.tituloAcento}</span>
        </h2>
        <p className="mx-auto max-w-2xl text-sm text-tinta-suave md:text-base">
          {t.subtitulo}
        </p>
        <LineaAcento className="mx-auto mt-5" />
      </Reveal>

      <Stagger
        className="relative grid gap-8 md:grid-cols-2 lg:gap-10 xl:grid-cols-4"
        step={0.16}
        amount={0.1}
      >
        {/* Línea conectora desktop: se dibuja al entrar y se llena hasta el paso activo */}
        <div
          className="pointer-events-none absolute left-[12%] right-[12%] top-10 hidden h-px overflow-hidden bg-gradient-to-r from-acento/20 via-acento/30 to-acento/20 xl:block"
          aria-hidden="true"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full origin-left bg-gradient-to-r from-acento via-[#6366f1] to-[#a78bfa]"
          />
          <div
            className="absolute inset-y-0 left-0 h-px bg-acento transition-[width] duration-500 ease-out motion-reduce:transition-none"
            style={{
              width:
                active === null
                  ? "0%"
                  : `${((active + 0.5) / pasos.length) * 100}%`,
            }}
          />
        </div>

        {pasos.map((step, i) => (
          <StaggerItem
            key={step.number}
            variant="card"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setActive(i);
            }}
            onPointerLeave={() => setActive(null)}
            className="group flex h-full flex-col items-center text-center"
          >
            <div
              className={`relative z-10 mb-5 flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 transition-all duration-300 motion-reduce:transition-none ${
                active === i
                  ? "scale-105 border-acento bg-acento/10 shadow-[0_0_26px_rgba(29,78,216,0.28)]"
                  : "border-borde bg-fondo"
              }`}
            >
              <span
                aria-hidden="true"
                className={`text-2xl transition-transform duration-300 motion-reduce:transition-none ${
                  active === i ? "scale-110" : ""
                }`}
              >
                {step.icon}
              </span>
              <span className="mt-0.5 text-[9px] font-bold tracking-widest text-acento">
                {step.number}
              </span>
            </div>

            <h3
              className={`mb-2 text-base font-bold leading-tight transition-colors duration-300 ${
                active === i ? "text-acento" : "text-tinta"
              }`}
            >
              {step.title}
            </h3>
            <p className="mb-4 text-sm leading-relaxed text-tinta-suave">
              {step.desc}
            </p>
            <span className="mt-auto rounded-full border border-acento/20 bg-acento/10 px-3 py-1.5 text-xs font-semibold leading-snug text-acento">
              {step.detail}
            </span>
          </StaggerItem>
        ))}
      </Stagger>

      {/* CTA */}
      <Reveal variant="up" delay={0.1} className="mt-14 text-center">
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href={contacto}
            className="rounded-xl bg-gradient-to-r from-acento-hover to-acento-hover px-6 py-3 font-semibold text-white shadow-lg shadow-acento/20 transition hover:opacity-90"
          >
            {t.cta} →
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-borde px-6 py-3 font-semibold transition hover:border-acento hover:text-acento"
          >
            💬 {t.whatsapp}
          </a>
        </div>
      </Reveal>
    </section>
  );
}
