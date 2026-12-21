import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import HowIWork from "@/components/HowIWork";
import Footer from "@/components/Footer";
import Link from "next/link";
import Image from "next/image";
import SeccionPrecios from "@/components/SeccionPrecios";
import Faq from "@/components/Faq";
import Testimonios from "@/components/Testimonios";
import { TESTIMONIOS } from "@/lib/testimonios";
import { SERVICIOS } from "@/lib/servicios";
import { CONTACT_EMAIL } from "@/lib/pricing";
import SpotlightCard from "@/components/SpotlightCard";
import Magnetic from "@/components/MagneticButton";
import GlowSurface from "@/components/GlowSurface";

export const metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main className="text-tinta min-h-screen">

      <Navbar />
      <Hero />

      {/* SERVICIOS — ¿EN QUÉ PUEDEMOS AYUDARTE? */}
      <section className="w-full px-6 md:px-10 lg:px-16 xl:px-20 py-16 max-w-[1480px] mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-semibold mb-3">
            ¿En qué{" "}
            <span className="texto-gradiente-clara">podemos ayudarte?</span>
          </h2>
          <p className="text-tinta-suave max-w-2xl mx-auto">
            Seis servicios con páginas propias: desarrollo web, tiendas online,
            plataformas SaaS, software a medida, automatización e IA, y
            aplicaciones móviles.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {SERVICIOS.map((s) => (
            <SpotlightCard
              key={s.slug}
              className="bg-superficie p-6 lg:p-7 rounded-xl border border-borde hover:border-acento/40 flex flex-col"
            >
              <p className="text-3xl mb-3" aria-hidden="true">{s.icono}</p>
              <h3 className="text-xl font-semibold mb-2 text-tinta leading-snug">{s.nombre}</h3>
              <p className="text-tinta-suave text-sm md:text-[15px] leading-relaxed">{s.tagline}</p>
              <Link
                href={`/servicios/${s.slug}`}
                className="inline-block mt-auto pt-4 text-sm font-semibold text-acento hover:underline"
              >
                Ver servicio →
              </Link>
            </SpotlightCard>
          ))}
        </div>
        <p className="text-center mt-8">
          <Link href="/servicios" className="text-acento hover:underline font-medium">
            Ver todos los servicios →
          </Link>
        </p>
      </section>

      {/* PROYECTOS */}
      <Projects />

      {/* CÓMO TRABAJO */}
      <HowIWork />

      {/* DIFERENCIALES — 5 */}
      <section className="w-full px-6 md:px-10 lg:px-16 xl:px-20 py-16 max-w-[1480px] mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-semibold mb-3">
            ¿Por qué trabajar{" "}
            <span className="texto-gradiente-clara">con Indexxel?</span>
          </h2>
          <p className="text-tinta-suave max-w-2xl mx-auto">
            Cinco diferenciales que se demuestran en el proceso y en los
            proyectos reales.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-6 gap-6 lg:gap-8 items-stretch">
          {[
            {
              icon: "🤝",
              title: "Trato directo con quien desarrolla",
              desc: "El cliente conversa con la persona que analiza y construye la solución.",
            },
            {
              icon: "🎯",
              title: "Soluciones según el negocio",
              desc: "No se fuerza a todos los clientes a utilizar la misma plantilla o plataforma.",
            },
            {
              icon: "📐",
              title: "Alcance y presupuesto claros",
              desc: "Antes de comenzar, el cliente sabe qué recibirá, cuánto costará y qué no está incluido.",
            },
            {
              icon: "👀",
              title: "Avances demostrables",
              desc: "El cliente puede revisar versiones funcionales durante el desarrollo.",
            },
            {
              icon: "🛠️",
              title: "Acompañamiento después del lanzamiento",
              desc: "Mantenimiento, correcciones y evolución de la solución.",
            },
          ].map((x, i) => (
            <SpotlightCard
              key={x.title}
              className={`bg-superficie p-6 lg:p-7 rounded-xl border border-borde hover:border-acento/40 h-full lg:col-span-2 ${
                i === 3 ? "lg:col-start-2" : ""
              } ${i === 4 ? "md:col-span-2 lg:col-start-4" : ""}`}
            >
              <p className="text-3xl mb-3">{x.icon}</p>
              <h3 className="text-lg font-semibold mb-2 text-tinta leading-snug">{x.title}</h3>
              <p className="text-tinta-suave text-sm md:text-[15px] leading-relaxed">{x.desc}</p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* BANDAS — No solo sitios web: sistemas completos */}
      <section className="w-full px-6 md:px-10 lg:px-16 xl:px-20 py-0 max-w-[1480px] mx-auto">
        <GlowSurface
          tone="clara"
          className="bg-gradient-to-r from-acento-suave via-superficie to-acento-suave border border-borde rounded-2xl px-8 py-12 md:px-12 md:py-14 text-center overflow-hidden"
        >
          <p className="text-3xl mb-3" aria-hidden="true">🧩</p>
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            No solo sitios web:{" "}
            <span className="texto-gradiente-clara">sistemas completos</span>
          </h2>
          <p className="text-tinta-suave max-w-2xl mx-auto">
            También sistemas con roles, paneles administrativos, bases de datos,
            pagos y automatizaciones: desde una página web hasta una plataforma
            empresarial.
          </p>
        </GlowSurface>
      </section>

      {/* FUNDADOR */}
      <section className="w-full px-6 md:px-10 lg:px-16 xl:px-20 py-20 max-w-[1480px] mx-auto">
        <div className="bg-superficie border border-borde rounded-2xl p-8 md:p-12">
          <h2 className="text-3xl font-semibold mb-8 text-center">
            Tecnología construida para{" "}
            <span className="texto-gradiente-clara">
              resolver necesidades reales
            </span>
          </h2>
          <div className="grid md:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="space-y-4 text-tinta-suave text-base lg:text-lg leading-relaxed">
              <p>
                La tecnología debe ayudar a los negocios a avanzar, no solo a
                verse mejor. Por eso cada proyecto comienza entendiendo qué
                necesitas, qué te frena hoy y qué quieres lograr.
              </p>
              <p>
                A partir de ahí diseñamos y desarrollamos una solución clara,
                funcional y sostenible: desde una página web hasta una
                plataforma empresarial con roles, pagos y automatizaciones. El
                objetivo no es usar la última herramienta, sino resolver el
                problema correcto.
              </p>
              <p>
                <strong className="text-tinta">Wilson Valencia</strong> —
                Fundador y desarrollador de software en Indexxel.
              </p>
            </div>
            <div className="relative w-64 h-64 md:w-80 md:h-80 xl:w-96 xl:h-96 rounded-2xl overflow-hidden border border-acento/30 shadow-lg mx-auto">
              <Image
                src="/profile.jpg"
                alt="Foto profesional de Wilson Valencia, fundador de Indexxel"
                fill
                sizes="(max-width: 768px) 256px, (max-width: 1280px) 320px, 384px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* LO QUE PUEDES COMPROBAR */}
      <section className="w-full px-6 md:px-10 lg:px-16 xl:px-20 py-16 max-w-[1480px] mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-semibold mb-3">
            Lo que puedes{" "}
            <span className="texto-gradiente-clara">comprobar</span>
          </h2>
          <p className="text-tinta-suave text-center text-sm mb-10">
            Hechos verificables de los proyectos construidos: en producción,
            demo funcional o publicada.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {[
            {
              icon: "🛒",
              title: "Pisarte",
              desc: "Tienda online de calzado en producción: catálogo, carrito y pasarela de pago.",
              tag: "En producción",
            },
            {
              icon: "🏫",
              title: "Saberly",
              desc: "Plataforma educativa multi-institución publicada: cada colegio tiene su propia URL, colores y logo.",
              tag: "Publicada",
            },
            {
              icon: "📱",
              title: "ARISE",
              desc: "App móvil de entrenamiento gamificado disponible en Google Play, con niveles, XP y misiones diarias.",
              tag: "Publicada en Google Play",
            },
            {
              icon: "🧾",
              title: "FlowBill",
              desc: "Sistema de gestión y facturación con Kanban, facturación con IVA 19% automático y portal del cliente. Demostración funcional.",
              tag: "Demo funcional",
            },
            {
              icon: "🤖",
              title: "FuzyChat AI",
              desc: "Asistente de WhatsApp conectado por la API oficial de Meta: conversaciones guardadas y derivación a humano. Demo en vivo.",
              tag: "Producto propio · Demo en vivo",
            },
            {
              icon: "🌐",
              title: "6 servicios con página propia",
              desc: "Desarrollo web, e-commerce, SaaS, software a medida, automatización e IA y aplicaciones móviles, cada una con su propia página.",
              tag: "Sobre Indexxel",
            },
          ].map((r) => (
            <SpotlightCard
              key={r.title}
              className="bg-gradient-to-br from-acento/10 to-acento/5 border border-acento/20 rounded-xl p-6 lg:p-7 h-full"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-2xl">{r.icon}</span>
                <span className="text-[10px] font-bold text-tinta-suave bg-fondo/50 px-2 py-0.5 rounded-full">
                  {r.tag}
                </span>
              </div>
              <div className="text-xl font-bold text-tinta mb-1 leading-snug">{r.title}</div>
              <p className="text-tinta-suave text-sm md:text-[15px] leading-relaxed">{r.desc}</p>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* TESTIMONIOS — solo aparece cuando hay uno aprobado en lib/testimonios.ts */}
      <Testimonios
        descripcion="Testimonios de clientes reales, publicados solo con su autorización."
      />

      {/* PRECIOS — moneda automática: Colombia ve COP, resto del mundo USD */}
      <SeccionPrecios />

      {/* FAQ — acordeón SEO-friendly con schema FAQPage */}
      <Faq />

      {/* CTA FINAL — tarjeta navy que conecta con el hero y el footer */}
      <section className="w-full px-6 md:px-10 lg:px-16 xl:px-20 py-16 max-w-[1480px] mx-auto">
        <GlowSurface
          tone="navy"
          className="superficie-navy relative border border-white/10 rounded-2xl p-8 md:p-12 text-center overflow-hidden text-texto-claro"
        >
          {/* Rejilla tenue + glow decorativo */}
          <div className="rejilla-navy pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="linea-gradiente absolute top-0 left-1/2 -translate-x-1/2 w-64" aria-hidden="true" />
          <h2 className="relative text-3xl md:text-4xl font-bold mb-3 text-texto-claro">
            ¿Tienes un proyecto en mente?
          </h2>
          <p className="relative text-texto-claro-suave mb-8 max-w-xl mx-auto text-sm md:text-base">
            Cuéntanos tu idea y recibe una primera orientación en menos de 24 horas
            hábiles, sin compromiso. La cotización definitiva la preparamos después
            de conocer tus necesidades.
          </p>
          <div className="relative flex gap-4 justify-center flex-wrap">
            <Magnetic className="inline-block">
              <Link
                href="/cotizar"
                className="boton-gradiente inline-block px-8 py-3 rounded-xl font-semibold transition shadow-lg shadow-[#6366f1]/25"
              >
                Quiero desarrollar mi proyecto
              </Link>
            </Magnetic>
            <Magnetic className="inline-block">
              <a
                href="https://wa.me/573236723179?text=Hola%2C%20vi%20el%20portafolio%20de%20Indexxel%20y%20me%20interesa%20hablar%20sobre%20un%20proyecto"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-8 py-3 border border-white/20 rounded-xl font-semibold hover:border-white/50 hover:bg-white/5 hover:text-white transition"
              >
                💬 WhatsApp
              </a>
            </Magnetic>
          </div>
          <p className="relative text-texto-claro-suave text-xs mt-5">
            O escríbenos a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#8ab4ff] hover:underline">
              {CONTACT_EMAIL}
            </a>
          </p>
        </GlowSurface>
      </section>

      <Footer />
    </main>
  );
}
