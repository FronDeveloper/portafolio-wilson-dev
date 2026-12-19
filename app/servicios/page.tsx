import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SpotlightCard from "@/components/SpotlightCard";
import { SERVICIOS } from "@/lib/servicios";

export const metadata: Metadata = {
  title: "Servicios — Desarrollo web, e-commerce, SaaS y más",
  description:
    "Servicios de Indexxel: diseño y desarrollo web, tiendas online, plataformas SaaS, software a medida, automatización e inteligencia artificial y aplicaciones móviles. Cada servicio tiene su propia página.",
  alternates: { canonical: "/servicios" },
};

export default function ServiciosPage() {
  return (
    <main className="text-tinta min-h-screen">
      <Navbar />

      <section className="w-full px-6 md:px-10 lg:px-16 xl:px-20 py-20 max-w-[1480px] mx-auto">
        <div className="text-center mb-14">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Servicios de{" "}
            <span className="text-acento">Indexxel</span>
          </h1>
          <p className="text-tinta-suave max-w-2xl mx-auto">
            Seis servicios con páginas propias: cada uno explica el problema que
            resuelve, qué incluye, para qué tipo de negocio es adecuado y tiene
            un caso de estudio relacionado.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {SERVICIOS.map((s) => (
            <SpotlightCard
              key={s.slug}
              className="bg-superficie border border-borde rounded-2xl p-6 lg:p-7 hover:border-acento h-full flex flex-col"
            >
              <p className="text-2xl" aria-hidden="true">
                {s.icono}
              </p>
              <h2 className="text-xl font-semibold mt-2 text-acento leading-snug">
                {s.nombre}
              </h2>
              <p className="text-tinta-suave text-sm md:text-[15px] mt-2 leading-relaxed">
                {s.tagline}
              </p>
              <Link
                href={`/servicios/${s.slug}`}
                className="inline-block mt-auto pt-4 text-sm font-semibold text-acento hover:underline"
              >
                Ver servicio →
              </Link>
            </SpotlightCard>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
