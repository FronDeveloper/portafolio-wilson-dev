import Link from "next/link";
import { ETAPAS, getContenidoEtapa } from "@/lib/servicios";
import { rutaLocalizada, TEXTOS } from "@/lib/i18n";
import SpotlightCard from "./SpotlightCard";
import { LineaAcento, Reveal, Stagger, StaggerItem } from "./Reveal";

/**
 * Sección "¿En qué etapa está tu negocio?".
 * En la home se muestran las 3 etapas principales como tarjetas:
 *   01 Iniciar presencia digital
 *   02 Vender productos online
 *   03 Automatizar un negocio que ya vende
 * La etapa 04 (crear una plataforma o aplicación propia) se ofrece como
 * aviso destacado que lleva a /servicios#producto, donde vive completa.
 */
export default function Etapas({ locale = "es" }) {
  const t = TEXTOS[locale].home.etapas;
  const soluciones = rutaLocalizada(locale, "/servicios");
  const etapasPrincipales = ETAPAS.filter((etapa) => etapa.id !== "producto");
  const etapaProducto = ETAPAS.find((etapa) => etapa.id === "producto");
  const contenidoProducto = etapaProducto
    ? getContenidoEtapa(etapaProducto, locale)
    : null;

  return (
    <section
      id="etapas"
      className="mx-auto w-full max-w-[1480px] px-6 py-16 md:px-10 lg:px-16 xl:px-20"
    >
      <Reveal variant="blur" className="mb-12 text-center">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-acento">
          {t.eyebrow}
        </p>
        <h2 className="mb-4 text-3xl font-bold md:text-4xl">
          {t.tituloAntes}{" "}
          <span className="texto-gradiente-clara">{t.tituloAcento}</span>
        </h2>
        <p className="mx-auto max-w-2xl text-tinta-suave">{t.subtitulo}</p>
        <LineaAcento className="mx-auto mt-5" />
      </Reveal>

      <Stagger
        className="grid items-stretch gap-7 lg:grid-cols-3 lg:gap-8"
        step={0.15}
      >
        {etapasPrincipales.map((etapa) => {
          const c = getContenidoEtapa(etapa, locale);
          const href = `${soluciones}#${c.ancla}`;
          return (
            <StaggerItem key={etapa.id} variant="card" className="h-full">
              <SpotlightCard className="group flex h-full flex-col rounded-2xl border border-borde bg-superficie p-6 transition hover:border-acento/50 lg:p-7">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-acento/15 to-acento/5 text-2xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transform-none motion-reduce:transition-none"
                    aria-hidden="true"
                  >
                    {etapa.icono}
                  </span>
                  <span className="rounded-full border border-acento/25 bg-acento/5 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-acento">
                    {t.eyebrow} {etapa.numero}
                  </span>
                </div>

                <h3 className="text-xl font-semibold leading-snug text-tinta">
                  {c.nombre}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-tinta-suave">
                  {c.subtitulo}
                </p>

                <div className="mt-5 space-y-3 text-sm">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-acento">
                      {t.idealPara}
                    </p>
                    <p className="mt-1 leading-relaxed text-tinta-suave">
                      {c.paraQuien}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-acento">
                      {t.logras}
                    </p>
                    <p className="mt-1 leading-relaxed text-tinta-suave">
                      {c.resultado}
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-2 border-t border-borde/70 pt-4">
                  {c.incluye.map((item) => (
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
                  href={href}
                  className="group/link mt-6 inline-flex items-center gap-2 rounded-xl border border-acento/40 px-4 py-2.5 text-center text-sm font-semibold text-acento transition hover:bg-acento/10"
                >
                  {t.cta}
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover/link:translate-x-1 motion-reduce:transition-none"
                  >
                    →
                  </span>
                </Link>
              </SpotlightCard>
            </StaggerItem>
          );
        })}
      </Stagger>

      {etapaProducto && contenidoProducto && (
        <Reveal
          variant="scale"
          delay={0.1}
          className="relative mt-8 flex flex-col items-start justify-between gap-5 overflow-hidden rounded-2xl border border-acento/30 bg-gradient-to-r from-acento/10 via-superficie to-superficie p-6 sm:flex-row sm:items-center md:p-7"
        >
          <div
            className="animar-flotar pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full bg-[#6366f1]/10 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative flex items-start gap-4">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-acento/15 to-acento/5 text-2xl"
              aria-hidden="true"
            >
              {etapaProducto.icono}
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-acento">
                {t.eyebrow} {etapaProducto.numero}
              </p>
              <h3 className="mt-1 text-lg font-semibold leading-snug text-tinta">
                {contenidoProducto.nombre}
              </h3>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-tinta-suave">
                {contenidoProducto.subtitulo}
              </p>
            </div>
          </div>
          <Link
            href={`${soluciones}#${contenidoProducto.ancla}`}
            className="relative inline-flex shrink-0 items-center gap-2 rounded-xl border border-acento/40 px-4 py-2.5 text-center text-sm font-semibold text-acento transition hover:bg-acento/10"
          >
            {t.verProducto} →
          </Link>
        </Reveal>
      )}

      <Reveal variant="fade" delay={0.15} className="mt-8 text-center">
        <Link
          href={soluciones}
          className="text-sm font-medium text-acento hover:underline"
        >
          {t.verTodas} →
        </Link>
      </Reveal>
    </section>
  );
}
