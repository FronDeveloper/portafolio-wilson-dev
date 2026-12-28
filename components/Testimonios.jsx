import Link from "next/link";
import { testimoniosDe, PROYECTOS_CON_TESTIMONIOS } from "@/lib/testimonios";
import { rutaLocalizada, TEXTOS } from "@/lib/i18n";
import { LineaAcento, Reveal, Stagger, StaggerItem } from "./Reveal";

/**
 * Testimonios aprobados de clientes reales.
 *
 * - Si no hay ninguno, no renderiza nada (el llamador decide qué mostrar).
 * - `tema="oscuro"` sirve para las páginas heredadas con fondo #0D1117.
 * - El texto original del cliente se conserva tal cual (está en español);
 *   en inglés se indica que es el testimonio original.
 */
export default function Testimonios({
  proyecto = null,
  headingLevel = "h2",
  locale = "es",
  titulo = null,
  descripcion = null,
  tema = "claro",
}) {
  const lista = testimoniosDe(proyecto);
  if (lista.length === 0) return null;

  const t = TEXTOS[locale].testimonios;
  const Heading = headingLevel;
  const oscuro = tema === "oscuro";
  const esIngles = locale === "en";

  const clases = oscuro
    ? {
        titulo: "text-white",
        acento: "text-[#C2B280]",
        descripcion: "text-gray-400",
        tarjeta: "bg-white/5 border-white/10",
        texto: "text-gray-300",
        nombre: "text-white",
        cargo: "text-gray-400",
        enlace: "text-[#C2B280] hover:underline",
        comilla: "text-[#C2B280]/40",
        separador: "border-white/10",
      }
    : {
        titulo: "text-tinta",
        acento: "text-acento",
        descripcion: "text-tinta-suave",
        tarjeta: "bg-superficie border-borde",
        texto: "text-tinta-suave",
        nombre: "text-tinta",
        cargo: "text-tinta-suave",
        enlace: "text-acento hover:underline",
        comilla: "text-acento/30",
        separador: "border-black/10",
      };

  return (
    <section className="mx-auto w-full max-w-[1480px] px-6 py-16 md:px-10 lg:px-16 xl:px-20">
      <Reveal variant="blur" className="mb-10 max-w-2xl">
        <Heading className={`mb-3 text-3xl font-semibold ${clases.titulo}`}>
          {titulo || t.titulo}
        </Heading>
        <p className={`text-sm leading-relaxed ${clases.descripcion}`}>
          {descripcion || t.descripcion}
        </p>
        <LineaAcento className="mt-5" />
      </Reveal>

      <Stagger className="grid gap-6 md:grid-cols-2" step={0.18}>
        {lista.map((item, idx) => {
          const infoProyecto = item.proyecto
            ? PROYECTOS_CON_TESTIMONIOS[item.proyecto]
            : null;

          return (
            <StaggerItem
              key={`${item.nombre}-${idx}`}
              as="figure"
              variant={idx % 2 === 0 ? "left" : "right"}
              className={`flex flex-col justify-between rounded-2xl border p-6 ${clases.tarjeta}`}
            >
              <div>
                <span
                  aria-hidden="true"
                  className={`mb-2 block font-serif text-4xl leading-none ${clases.comilla}`}
                >
                  “
                </span>
                <blockquote
                  lang="es"
                  className={`whitespace-pre-line text-sm leading-relaxed ${clases.texto}`}
                >
                  {item.texto}
                </blockquote>
                {esIngles && (
                  <p className={`mt-2 text-xs italic ${clases.descripcion}`}>
                    {t.notaIdioma}
                  </p>
                )}
              </div>

              <figcaption
                className={`mt-5 border-t pt-4 ${clases.separador}`}
              >
                <p className={`text-sm font-semibold ${clases.nombre}`}>
                  {item.nombre}
                </p>
                {item.cargo && (
                  <p className={`mt-0.5 text-xs ${clases.cargo}`}>
                    {item.cargo}
                  </p>
                )}
                {item.proyecto && infoProyecto && (
                  <Link
                    href={rutaLocalizada(locale, `/projects/${item.proyecto}`)}
                    className={`mt-2 inline-block text-xs ${clases.enlace}`}
                  >
                    {t.verProyecto} {infoProyecto.nombre} →
                  </Link>
                )}
                {item.proyecto && (
                  <p className={`mt-2 text-[11px] ${clases.descripcion}`}>
                    {t.autorizacion}
                  </p>
                )}
              </figcaption>
            </StaggerItem>
          );
        })}
      </Stagger>

      {proyecto && (
        <p className={`mt-6 text-xs ${clases.descripcion}`}>
          {t.autorizacion}{" "}
          <Link
            href={`/testimonios?proyecto=${proyecto}`}
            className={clases.enlace}
          >
            {t.dejarTestimonio}
          </Link>
        </p>
      )}
    </section>
  );
}
