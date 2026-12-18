import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getServicio, IMAGEN_POR_SLUG } from "@/lib/servicios";
import { planParaTipo, formatearCOP, formatearUSD, SITE_URL } from "@/lib/pricing";

/**
 * /servicios/[slug] — una página por servicio con problema, incluye,
 * público, proyecto real relacionado, FAQs y JSON-LD
 * (Service + FAQPage + BreadcrumbList).
 */

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const servicio = getServicio(slug);
  if (!servicio) return { title: "Servicio no encontrado | Indexxel" };
  return {
    title: `${servicio.nombre} — Servicio de Indexxel`,
    description: `${servicio.tagline} ${servicio.descripcion}`,
    alternates: { canonical: `/servicios/${servicio.slug}` },
  };
}

export default async function ServicioDetailPage({ params }: Params) {
  const { slug } = await params;
  const servicio = getServicio(slug);
  if (!servicio) notFound();

  const plan = planParaTipo(servicio.tipoCotizar);
  const precio =
    `desde ${formatearCOP(plan.desde.cop)} COP (${formatearUSD(
      plan.desde.usd
    )} USD)`;
  const soporte =
    plan.soporteMeses === 1
      ? "1 mes de soporte incluido"
      : `${plan.soporteMeses} meses de soporte incluido`;

  const base = SITE_URL;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Indexxel", item: base },
          { "@type": "ListItem", position: 2, name: "Servicios", item: `${base}/servicios` },
          { "@type": "ListItem", position: 3, name: servicio.nombre, item: `${base}/servicios/${servicio.slug}` },
        ],
      },
      {
        "@type": "Service",
        name: servicio.nombre,
        description: servicio.descripcion,
        url: `${base}/servicios/${servicio.slug}`,
        provider: {
          "@type": "Organization",
          name: "Indexxel",
          url: base,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: servicio.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <main className="text-tinta min-h-screen">
      <Navbar />

      <section className="px-8 md:px-20 py-14 max-w-4xl mx-auto">
        <Link
          href="/servicios"
          className="text-sm text-tinta-suave hover:text-acento transition inline-block mb-6"
        >
          ← Volver a servicios
        </Link>

        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <p className="text-3xl" aria-hidden="true">
            {servicio.icono}
          </p>
          <h1 className="text-3xl md:text-4xl font-bold">{servicio.nombre}</h1>
        </div>

        <p className="text-tinta-suave text-lg leading-relaxed">
          {servicio.descripcion}
        </p>

        <div className="grid md:grid-cols-2 gap-8 mt-12">
          <div>
            <h2 className="text-xl font-semibold mb-3">Problema que resuelve</h2>
            <p className="text-tinta-suave leading-relaxed">{servicio.problema}</p>

            <h2 className="text-xl font-semibold mb-3 mt-10">Qué incluye</h2>
            <ul className="space-y-2 text-tinta-suave">
              {servicio.incluye.map((i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-acento">✓</span>
                  <span>{i}</span>
                </li>
              ))}
            </ul>

            <h2 className="text-xl font-semibold mb-3 mt-10">Para qué tipo de negocio es adecuado</h2>
            <p className="text-tinta-suave leading-relaxed">{servicio.publico}</p>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-3">Referencia de precios</h2>
            <p className="text-tinta-suave mb-2">
              Precio base orientativo: <strong>{precio}</strong>
            </p>
            <p className="text-tinta-suave mb-2">
              Plazo: <strong>{plan.plazo}</strong>
            </p>
            <p className="text-tinta-suave mb-6">
              Soporte: <strong>{soporte}</strong>
            </p>
            <Link
              href={`/cotizar?tipo=${servicio.tipoCotizar}`}
              className="inline-block bg-acento text-white font-semibold px-6 py-3 rounded-xl hover:bg-acento-hover transition"
            >
              Solicitar cotización
            </Link>
          </div>
        </div>

        {servicio.proyecto && (
          <div className="mt-12 bg-superficie border border-borde rounded-2xl p-6">
            <h2 className="text-xl font-semibold mb-4">Proyecto real relacionado</h2>
            <div className="flex flex-col md:flex-row gap-6">
              <div className="relative w-full md:w-48 h-32 shrink-0 rounded-xl overflow-hidden border border-borde">
                <Image
                  src={IMAGEN_POR_SLUG[servicio.slug] || "/og-indexxel.png"}
                  alt={servicio.proyecto.titulo}
                  fill
                  sizes="(max-width: 768px) 100vw, 192px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-semibold">{servicio.proyecto.titulo}</p>
                <p className="text-tinta-suave text-sm mt-1">{servicio.proyecto.tipo}</p>
                {servicio.proyecto.estado && (
                  <p className="text-xs text-tinta-suave mt-1">{servicio.proyecto.estado}</p>
                )}
                <Link
                  href={servicio.proyecto.link}
                  className="inline-block mt-3 text-sm font-semibold text-acento hover:underline"
                >
                  Ver caso de estudio →
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="mt-12">
          <h2 className="text-2xl font-semibold mb-4">Preguntas frecuentes</h2>
          <div className="space-y-3">
            {servicio.faqs.map((f) => (
              <details
                key={f.q}
                className="bg-superficie border border-borde rounded-xl overflow-hidden"
              >
                <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-tinta">
                  {f.q}
                </summary>
                <p className="px-5 pb-5 text-tinta-suave text-sm leading-relaxed">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </div>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </section>

      <Footer />
    </main>
  );
}
