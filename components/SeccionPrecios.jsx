"use client";

/**
 * SeccionPrecios — "Inversión transparente"
 * ============================================================
 * Los planes y precios vienen de lib/pricing.ts (fuente única).
 * Detecta Colombia por zona horaria y muestra COP; el visitante
 * puede cambiar a USD manualmente.
 *
 * Los nombres, descripciones e ítems visibles se localizan ES / EN
 * con TEXTOS[locale].precios (mismos precios, distinto idioma).
 * ============================================================
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import SpotlightCard from "./SpotlightCard";
import Magnetic from "./MagneticButton";
import { LineaAcento, Reveal, Stagger, StaggerItem } from "./Reveal";
import {
  HORA_EXTRA,
  PLANES,
  PLANES_MANTENIMIENTO,
  formatearCOP,
  formatearUSD,
} from "@/lib/pricing";
import { rutaLocalizada, TEXTOS } from "@/lib/i18n";

const esColombia = () => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return tz === "America/Bogota";
  } catch {
    return false;
  }
};

export default function SeccionPrecios({ locale = "es" }) {
  // El primer render (servidor y cliente) muestra USD para no romper la
  // hidratación; después de hidratar cambia a COP si está en Colombia.
  const [moneda, setMoneda] = useState("USD");

  useEffect(() => {
    if (esColombia()) setMoneda("COP");
  }, []);

  const t = TEXTOS[locale].precios;
  const contacto = rutaLocalizada(locale, "/contact");

  const precio = (plan) =>
    moneda === "COP"
      ? `${formatearCOP(plan.desde.cop)} COP`
      : `${formatearUSD(plan.desde.usd)} USD`;

  // En español el CTA lleva al cotizador con el tipo preseleccionado;
  // en inglés, al formulario de contacto (mismo pipeline de CRM).
  const ctaPrincipal = (planId) =>
    locale === "es" ? `/cotizar?tipo=${planId}` : `${contacto}?tipo=${planId}`;

  return (
    <section
      id="precios"
      className="mx-auto w-full max-w-[1480px] px-6 py-16 md:px-10 lg:px-16 xl:px-20"
    >
      <Reveal
        variant="up"
        className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h2 className="mb-3 text-3xl font-semibold">
            {t.titulo}{" "}
            <span className="texto-gradiente-clara">{t.tituloAcento}</span>
          </h2>
          <p className="max-w-xl text-sm text-tinta-suave">{t.subtitulo}</p>
          <LineaAcento className="mt-5" />
        </div>

        <div
          className="inline-flex self-start overflow-hidden rounded-lg border border-borde text-xs sm:self-auto"
          role="group"
          aria-label={t.monedaLabel}
        >
          {["COP", "USD"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMoneda(m)}
              aria-pressed={moneda === m}
              className={`px-3 py-2 font-semibold transition ${
                moneda === m
                  ? "bg-acento text-white"
                  : "text-tinta hover:bg-fondo"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </Reveal>

      <Stagger
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
        step={0.15}
      >
        {PLANES.map((plan) => {
          const copy = t.planes[plan.id];
          const plazo = t.plazos[plan.id];
          return (
            <StaggerItem key={plan.id} variant="card" className="h-full">
              <SpotlightCard
                className={`relative flex h-full flex-col rounded-xl border p-6 ${
                plan.destacado
                  ? "border-acento/50 bg-gradient-to-b from-acento-hover/10 to-acento-hover/5 shadow-lg shadow-acento/20"
                  : "border-borde bg-superficie hover:border-borde-fuerte"
              }`}
            >
              {plan.destacado && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-acento-hover to-acento-hover px-3 py-1 text-[10px] font-bold text-white">
                  {t.recomendado}
                </span>
              )}
              <h3 className="mb-1 text-lg font-bold text-tinta">
                {copy.nombre}
              </h3>
              <p className="mb-4 text-xs text-tinta-suave">{copy.sub}</p>
              <p className="mb-1 text-3xl font-extrabold">
                <span
                  className={
                    plan.destacado ? "texto-gradiente-clara" : "text-tinta"
                  }
                >
                  {t.desde} {precio(plan)}
                </span>
              </p>
              <p className="mb-5 text-xs text-tinta-suave">
                {plazo} · {t.soporte} {plan.soporteMeses}{" "}
                {plan.soporteMeses === 1 ? t.mes : t.meses}
              </p>
              <ul className="mb-6 flex-1 space-y-2">
                {copy.incluye.map((f) => (
                  <li
                    key={f}
                    className="flex items-center gap-2 text-xs text-tinta"
                  >
                    <span
                      className={
                        plan.destacado ? "text-acento" : "text-green-700"
                      }
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <Magnetic className="block">
                <Link
                  href={ctaPrincipal(plan.id)}
                  className={`block rounded-xl py-2.5 text-center text-sm font-semibold transition ${
                    plan.destacado
                      ? "bg-gradient-to-r from-acento-hover to-acento-hover text-white hover:opacity-90"
                      : "border border-borde hover:border-acento hover:text-acento"
                  }`}
                >
                  {t.cta}
                </Link>
              </Magnetic>
              </SpotlightCard>
            </StaggerItem>
          );
        })}
      </Stagger>

      {/* Acompañamiento mensual opcional: acordeón cerrado por defecto */}
      <Reveal variant="up" amount={0.1}>
      <details className="group mt-12 rounded-2xl border border-borde bg-superficie/60 p-5 md:p-6">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-tinta [&::-webkit-details-marker]:hidden md:text-lg">
          <span>{t.mantenimientoToggle}</span>
          <span
            aria-hidden="true"
            className="text-acento transition-transform duration-300 group-open:rotate-180"
          >
            ▾
          </span>
        </summary>
        <div className="mt-6">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h3 className="text-xl font-semibold text-tinta">
              {t.mantenimientoTitulo}{" "}
              <span className="text-acento">{t.mantenimientoAcento}</span>
            </h3>
            <p className="text-xs text-tinta-suave">
              {t.horaExtra}: {formatearCOP(HORA_EXTRA.cop)} COP /{" "}
              {formatearUSD(HORA_EXTRA.usd)} USD
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {PLANES_MANTENIMIENTO.map((plan) => {
            const copy = t.mantenimiento[plan.id];
            return (
              <SpotlightCard
                key={plan.id}
                className={`relative flex flex-col rounded-xl border p-6 ${
                  plan.destacado
                    ? "border-acento/50 bg-gradient-to-b from-acento/10 to-transparent shadow-lg shadow-acento/20"
                    : "border-borde bg-superficie hover:border-borde-fuerte"
                }`}
              >
                {plan.destacado && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-acento px-3 py-1 text-[10px] font-bold text-white">
                    {t.masElegido}
                  </span>
                )}
                <h4 className="mb-1 text-base font-bold text-tinta">
                  {copy.nombre}
                </h4>
                <p className="mb-4 text-xs text-tinta-suave">{copy.sub}</p>
                <p className="mb-1 text-2xl font-extrabold text-tinta">
                  {precio(plan)}
                  <span className="text-sm font-normal text-tinta-suave">
                    {t.porMes}
                  </span>
                </p>
                <p className="mb-4 text-[11px] text-tinta-suave">
                  {t.incluyeHorasA} {plan.horas} {t.incluyeHorasB}{" "}
                  {copy.respuesta}
                </p>
                <ul className="mb-6 flex-1 space-y-2">
                  {copy.incluye.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-xs text-tinta"
                    >
                      <span className="mt-0.5 text-acento" aria-hidden="true">
                        ✓
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Magnetic className="block">
                  <Link
                    href={`${contacto}?tipo=mantenimiento`}
                    className="block rounded-xl border border-acento/50 py-2.5 text-center text-sm font-semibold text-acento transition hover:bg-acento/10"
                  >
                    {t.ctaMantenimiento}
                  </Link>
                </Magnetic>
              </SpotlightCard>
            );
          })}
          </div>
        </div>
      </details>
      </Reveal>

      <Reveal as="p" variant="fade" delay={0.1} className="mt-4 text-center text-xs text-tinta-suave">
        * {t.nota}
      </Reveal>
      <Reveal variant="fade" delay={0.15} className="mt-5 text-center">
        <Link
          href="#contratacion"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-acento underline decoration-acento/40 underline-offset-4 transition hover:decoration-acento"
        >
          {t.verContratacion}
          <span aria-hidden="true">↓</span>
        </Link>
      </Reveal>
    </section>
  );
}
