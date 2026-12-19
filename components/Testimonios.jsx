import Link from "next/link";
import { testimoniosDe, PROYECTOS_CON_TESTIMONIOS } from "@/lib/testimonios";

/**
 * Testimonios aprobados de clientes reales.
 *
 * - Si no hay ninguno, no renderiza nada (el llamador decide qué mostrar).
 * - `tema="oscuro"` sirve para las páginas heredadas con fondo #0D1117.
 */
export default function Testimonios({
  proyecto = null,
  headingLevel = "h2",
  titulo = "Lo que dicen quienes han trabajado con nosotros",
  descripcion = null,
  tema = "claro",
}) {
  const lista = testimoniosDe(proyecto);
  if (lista.length === 0) return null;

  const Heading = headingLevel;
  const oscuro = tema === "oscuro";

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
    <section className="w-full px-6 md:px-10 lg:px-16 xl:px-20 py-16 max-w-[1480px] mx-auto">
      <div className="max-w-2xl mb-10">
        <Heading className={`text-3xl font-semibold mb-3 ${clases.titulo}`}>
          {titulo}
        </Heading>
        {descripcion && (
          <p className={`text-sm leading-relaxed ${clases.descripcion}`}>
            {descripcion}
          </p>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {lista.map((t, idx) => {
          const infoProyecto = t.proyecto
            ? PROYECTOS_CON_TESTIMONIOS[t.proyecto]
            : null;

          return (
            <figure
              key={`${t.nombre}-${idx}`}
              className={`border rounded-2xl p-6 flex flex-col justify-between ${clases.tarjeta}`}
            >
              <div>
                <span
                  aria-hidden="true"
                  className={`block text-4xl leading-none mb-2 font-serif ${clases.comilla}`}
                >
                  “
                </span>
                <blockquote
                  className={`text-sm leading-relaxed whitespace-pre-line ${clases.texto}`}
                >
                  {t.texto}
                </blockquote>
              </div>

              <figcaption className={`mt-5 pt-4 border-t ${clases.separador}`}>
                <p className={`font-semibold text-sm ${clases.nombre}`}>
                  {t.nombre}
                </p>
                {t.cargo && (
                  <p className={`text-xs mt-0.5 ${clases.cargo}`}>{t.cargo}</p>
                )}
                {t.proyecto && infoProyecto && (
                  <Link
                    href={`/projects/${t.proyecto}`}
                    className={`inline-block text-xs mt-2 ${clases.enlace}`}
                  >
                    Ver proyecto: {infoProyecto.nombre} →
                  </Link>
                )}
              </figcaption>
            </figure>
          );
        })}
      </div>

      {proyecto && (
        <p className={`text-xs mt-6 ${clases.descripcion}`}>
          Testimonio publicado con autorización de su autor.{" "}
          <Link
            href={`/testimonios?proyecto=${proyecto}`}
            className={clases.enlace}
          >
            Dejar un testimonio
          </Link>
        </p>
      )}
    </section>
  );
}
