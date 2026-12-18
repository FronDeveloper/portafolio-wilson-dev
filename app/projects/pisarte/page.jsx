import Navbar from "@/components/Navbar";
import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "Pisarte — Tienda online de calzado en producción",
  description:
    "Tienda online de calzado en producción: catálogo de productos, carrito de compras y pasarela de pago. Funciona con clientes reales. Construida con Next.js.",
  keywords: [
    "tienda online calzado colombia",
    "ecommerce calzado next.js",
    "pisarte tienda online",
    "desarrollo ecommerce colombia producción",
  ],
  openGraph: {
    images: ["/og-indexxel.png"],
    title: "Pisarte — Tienda online de calzado en producción",
    description:
      "Tienda online de calzado con catálogo, carrito y pasarela de pago. En producción en https://pisarteoficial.com.",
    url: "/projects/pisarte",
  },
  alternates: {
    canonical: "/projects/pisarte",
  },
};

export default function PisarteProject() {
  return (
    <main className="min-h-screen bg-[#0D1117] text-white">
      <Navbar />

      <section className="px-8 md:px-20 py-20 max-w-4xl mx-auto">
        <Link href="/projects" className="text-sm text-gray-400 hover:text-[#C2B280] transition inline-block mb-6">
          ← Volver a proyectos
        </Link>

        <h1 className="text-4xl md:text-5xl font-bold mb-6 text-[#C2B280]">
          Pisarte
        </h1>

        <div className="relative w-full h-96 mb-10 rounded-xl overflow-hidden">
          <Image
            src="/images/pisarte.jpg"
            alt="Pisarte — Tienda online de calzado"
            fill
            sizes="(max-width: 768px) 100vw, 1000px"
            className="object-cover object-top"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <div>
            <h2 className="text-2xl font-semibold mb-3">Descripción</h2>
            <p className="text-gray-400">
              Tienda online real con productos de calzado, carrito de compras y pasarela de pago integrada.
              La tienda está en producción y recibe pedidos reales.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-3">Problema que resuelve</h2>
            <p className="text-gray-400">
              El cliente necesitaba vender sus productos de calzado en línea sin complicaciones técnicas.
            </p>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-2xl font-semibold mb-3">Solución implementada</h2>
          <p className="text-gray-400">
            Desarrollamos una tienda completa con Next.js, Tailwind CSS y pasarela de pago.
            El sitio permite navegación por categorías, filtro de productos y carrito persistente
            con checkout optimizado para móviles.
          </p>
        </div>

        <div className="mb-10">
          <h2 className="text-2xl font-semibold mb-3">Tecnologías utilizadas</h2>
          <div className="flex flex-wrap gap-2">
            {["Next.js", "Tailwind CSS", "Stripe", "MongoDB", "Vercel"].map(tech => (
              <span key={tech} className="bg-[#111] border border-gray-800 px-3 py-1 rounded-full text-sm text-gray-300">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-[#111] p-6 rounded-xl border border-gray-800 mb-6">
          <h3 className="text-xl font-semibold mb-2 text-[#C2B280]">Funcionalidades verificadas</h3>
          <p className="text-gray-400">
            • Catálogo con productos reales y navegación por categorías
            • Carrito de compras con persistencia
            • Pasarela de pago integrada
            • Checkout optimizado para móviles
          </p>
        </div>

        <div className="flex gap-4 flex-wrap">
          <a
            href="https://pisarteoficial.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-6 py-3 bg-[#C2B280] text-black rounded-xl font-semibold hover:opacity-80 transition"
          >
            🌐 Ver tienda en vivo →
          </a>
          <a
            href="https://github.com/FronDeveloper/ecommerce-pisarte"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-6 py-3 border border-gray-600 rounded-xl font-semibold hover:bg-white hover:text-black transition"
          >
            📦 Ver código en GitHub
          </a>
        </div>
      </section>

      {/* CTA de cierre — P1 del informe: los casos terminaban sin siguiente paso */}
      <section className="border-t border-gray-800 mt-14 pt-10 pb-16 text-center">
        <h2 className="text-2xl md:text-3xl font-semibold text-white mb-3">
          ¿Quieres un sistema así para tu empresa?
        </h2>
        <p className="text-gray-400 max-w-xl mx-auto mb-7">
          Cuéntanos tu proceso y recibe una primera orientación en menos de 24 horas hábiles, sin compromiso.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <a
            href="/cotizar"
            className="inline-block px-6 py-3 bg-[#C2B280] text-black rounded-xl font-semibold hover:opacity-80 transition"
          >
            Cotizar mi proyecto
          </a>
          <a
            href="/contact"
            className="inline-block px-6 py-3 border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-white/10 transition"
          >
            Escríbanos por contacto
          </a>
        </div>
      </section>
    </main>
  );
}
