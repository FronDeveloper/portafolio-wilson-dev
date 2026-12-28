import { TEXTOS } from "@/lib/i18n";

/**
 * Banda en movimiento con los servicios concretos (solo CSS, sin JS).
 * Es decorativa: el mismo contenido está accesible en las secciones de
 * etapas y proyectos, por eso va con aria-hidden. Se pausa al pasar el
 * cursor y se detiene con prefers-reduced-motion.
 */
export default function Marquee({ locale = "es" }) {
  const items = TEXTOS[locale].home.marquee;

  return (
    <section
      aria-hidden="true"
      className="relative my-2 overflow-hidden bg-navy-950 py-5"
    >
      <div className="marquee relative -mx-6 -rotate-1 border-y border-white/10 bg-gradient-to-r from-navy-900 via-navy-950 to-navy-900 py-5">
        <div className="marquee-track">
          {[0, 1].map((copia) => (
            <div
              key={copia}
              className={`flex shrink-0 items-center gap-8 pr-8 ${
                copia === 1 ? "marquee-extra" : ""
              }`}
            >
              {items.map((item, i) => (
                <span
                  key={`${copia}-${item}`}
                  className="flex items-center gap-8 whitespace-nowrap text-2xl font-bold tracking-tight md:text-4xl"
                >
                  <span className={i % 2 === 0 ? "texto-gradiente" : "text-texto-claro"}>
                    {item}
                  </span>
                  <span className="text-sm text-acento md:text-base">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
