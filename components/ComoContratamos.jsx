import Link from "next/link";
import { TEXTOS } from "@/lib/i18n";
import { LineaAcento, Reveal, Stagger, StaggerItem } from "./Reveal";

/**
 * "Cómo contratamos": proceso de 6 pasos, sellos de confianza y enlace a
 * legales. Se muestra en la home (después de precios) y en /contact
 * (#contratacion), en ES y EN.
 */
export default function ComoContratamos({ locale = "es", className = "" }) {
  const t = TEXTOS[locale].contacto.contratacion;

  return (
    <section
      id="contratacion"
      aria-labelledby="contratacion-titulo"
      className={`scroll-mt-28 ${className}`}
    >
      <Reveal variant="blur" className="max-w-2xl">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-acento">
          {t.etiqueta}
        </p>
        <h2
          id="contratacion-titulo"
          className="text-3xl font-bold leading-tight md:text-4xl"
        >
          {t.titulo}
        </h2>
        <LineaAcento className="mt-4" />
        <p className="mt-4 text-base leading-relaxed text-tinta-suave">
          {t.intro}
        </p>
      </Reveal>

      <Stagger
        step={0.1}
        className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {t.pasos.map((paso, i) => (
          <StaggerItem
            key={paso.titulo}
            variant="card"
            className="h-full rounded-2xl border border-borde bg-superficie p-5"
          >
            <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-acento/10 text-sm font-bold text-acento">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mb-1.5 text-base font-semibold text-tinta">
              {paso.titulo}
            </h3>
            <p className="text-sm leading-relaxed text-tinta-suave">
              {paso.texto}
            </p>
          </StaggerItem>
        ))}
      </Stagger>

      <Reveal
        delay={0.1}
        className="mt-8 rounded-2xl border border-acento/30 bg-gradient-to-r from-acento/10 via-superficie to-acento/5 p-6"
      >
        <ul className="grid gap-3 sm:grid-cols-2">
          {t.sellos.map((sello) => (
            <li
              key={sello}
              className="flex items-start gap-2 text-sm font-medium text-tinta"
            >
              <span className="mt-0.5 text-acento" aria-hidden="true">
                ✓
              </span>
              {sello}
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-borde pt-4 text-xs text-tinta-suave">
          {t.legalesAntes}{" "}
          <Link
            href="/privacidad"
            className="text-acento underline hover:opacity-80"
          >
            {t.privacidad}
          </Link>{" "}
          {t.legalesUnion}{" "}
          <Link
            href="/terminos"
            className="text-acento underline hover:opacity-80"
          >
            {t.terminos}
          </Link>
          .
        </p>
      </Reveal>
    </section>
  );
}
