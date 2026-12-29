/**
 * JsonLd — Datos estructurados schema.org (JSON-LD)
 * ============================================================
 * Server component. Se monta una vez en app/layout.tsx.
 * Precios y servicios salen de lib/pricing.ts / lib/servicios.ts.
 * El nombre público del fundador también aparece en /about.
 * El nombre legal y el NIT viven aquí, en el pie y en las páginas legales.
 * ============================================================
 */

import {
  CONTACT_EMAIL,
  PLANES,
  PLANES_MANTENIMIENTO,
  SITE_URL,
  WHATSAPP_PHONE,
  formatearCOP,
  formatearUSD,
} from "@/lib/pricing";
import { SERVICIOS } from "@/lib/servicios";
import { BRAND, LEGAL } from "@/lib/brand";
import { TEXTOS } from "@/lib/i18n";

const DESCRIPCIONES = {
  landing:
    "Página web profesional (landing page o sitio institucional) para iniciar la presencia digital de un emprendimiento o pyme, con textos orientados a clientes, formulario de contacto, WhatsApp y SEO básico.",
  ecommerce:
    "Tienda online con catálogo, carrito, panel de administración y pasarelas de pago según el país y la cuenta del cliente, para vender productos por internet.",
  saas: "Sistema de gestión, plataforma web o app a medida con panel administrativo, base de datos propia, roles y despliegue incluido, para automatizar un negocio que ya vende.",
};

const TELEFONO = `+${WHATSAPP_PHONE}`;
const NOMBRES_PLANES = TEXTOS.es.precios.planes;
const NOMBRES_MANTENIMIENTO = TEXTOS.es.precios.mantenimiento;

export default function JsonLd() {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: BRAND.name,
        description: `${BRAND.name} — ${BRAND.descriptor}. Página web, tienda online, asistente con IA y sistemas de gestión para lanzar y hacer crecer tu negocio en internet, sin que tengas que saber de tecnología.`,
        inLanguage: ["es-CO", "en"],
        publisher: { "@id": `${SITE_URL}/#servicio` },
      },
      ...SERVICIOS.map((s) => ({
        "@type": "Service",
        "@id": `${SITE_URL}/servicios/${s.slug}`,
        name: s.nombre,
        description: s.descripcion,
        url: `${SITE_URL}/servicios/${s.slug}`,
        provider: { "@id": `${SITE_URL}/#servicio` },
      })),
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#persona`,
        name: LEGAL.name,
        taxID: LEGAL.nit,
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/profile.jpg`,
        jobTitle: "Fundador y director de proyectos",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Itagüí",
          addressRegion: "Antioquia",
          addressCountry: "CO",
        },
        description:
          "Fundador y desarrollador de software de Indexxel. Ayuda a emprendedores y pymes a lanzar y hacer crecer su negocio en internet: páginas web, tiendas online, asistentes con IA, sistemas de gestión y aplicaciones móviles.",
        email: `mailto:${CONTACT_EMAIL}`,
        sameAs: [
          "https://github.com/FronDeveloper",
          "https://www.linkedin.com/in/wilson-valencia-939069408/",
        ],
        knowsAbout: [
          "Lanzamiento digital para emprendedores",
          "Desarrollo web",
          "E-commerce",
          "Integración de pasarelas de pago",
          "Automatización con inteligencia artificial",
          "Sistemas de gestión a medida",
          "Aplicaciones móviles",
          "Next.js",
          "React",
          "TypeScript",
          "Supabase",
          "PostgreSQL",
          "Flutter",
        ],
        worksFor: { "@id": `${SITE_URL}/#servicio` },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#servicio`,
        name: BRAND.name,
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/opengraph-image`,
        description: `${BRAND.name} — ${BRAND.descriptor}: página web, tienda online, asistente con IA, sistemas de gestión y automatizaciones para lanzar y hacer crecer tu negocio en internet. Primera orientación en menos de 24 horas hábiles; la cotización definitiva se prepara después de conocer tus necesidades.`,
        email: CONTACT_EMAIL,
        telephone: TELEFONO,
        priceRange: `${formatearCOP(PLANES[0].desde.cop)} - ${formatearCOP(
          PLANES[2].desde.cop
        )} COP · ${formatearUSD(PLANES[0].desde.usd)} - ${formatearUSD(
          PLANES[2].desde.usd
        )} USD`,
        areaServed: [
          { "@type": "Country", name: "Colombia" },
          { "@type": "Place", name: "Clientes internacionales (remoto)" },
        ],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Itagüí",
          addressRegion: "Antioquia",
          addressCountry: "CO",
        },
        taxID: LEGAL.nit,
        availableLanguage: ["es", "en"],
        founder: { "@id": `${SITE_URL}/#persona` },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "sales",
          telephone: TELEFONO,
          email: CONTACT_EMAIL,
          availableLanguage: ["Spanish", "English"],
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Soluciones para lanzar y hacer crecer tu negocio",
          itemListElement: [
            ...PLANES.flatMap((plan) => {
              const nombre = NOMBRES_PLANES[plan.id].nombre;
              return [
                {
                  "@type": "Offer",
                  itemOffered: {
                    "@type": "Service",
                    name: nombre,
                    description: DESCRIPCIONES[plan.id],
                  },
                  priceCurrency: "COP",
                  price: plan.desde.cop,
                  description: `Precio base desde ${formatearCOP(
                    plan.desde.cop
                  )} COP. El valor final depende del alcance.`,
                  priceSpecification: {
                    "@type": "PriceSpecification",
                    priceCurrency: "COP",
                    minPrice: plan.desde.cop,
                    valueAddedTaxIncluded: false,
                  },
                },
                {
                  "@type": "Offer",
                  itemOffered: {
                    "@type": "Service",
                    name: nombre,
                    description: DESCRIPCIONES[plan.id],
                  },
                  priceCurrency: "USD",
                  price: plan.desde.usd,
                  description: `Precio base desde ${formatearUSD(
                    plan.desde.usd
                  )} USD. El valor final depende del alcance.`,
                  priceSpecification: {
                    "@type": "PriceSpecification",
                    priceCurrency: "USD",
                    minPrice: plan.desde.usd,
                    valueAddedTaxIncluded: false,
                  },
                },
              ];
            }),
            ...PLANES_MANTENIMIENTO.map((plan) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: NOMBRES_MANTENIMIENTO[plan.id].nombre,
                description:
                  "Acompañamiento mensual: actualizaciones, copias de seguridad, monitoreo, corrección de errores y soporte.",
              },
              priceCurrency: "COP",
              price: plan.desde.cop,
              description: `${
                NOMBRES_MANTENIMIENTO[plan.id].nombre
              }: ${formatearCOP(plan.desde.cop)} COP por mes. Incluye ${
                plan.horas
              } h de trabajo mensual.`,
              priceSpecification: {
                "@type": "PriceSpecification",
                priceCurrency: "COP",
                minPrice: plan.desde.cop,
                unitText: "mes",
              },
            })),
          ],
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
