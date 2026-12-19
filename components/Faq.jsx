/**
 * Faq — Preguntas frecuentes + FAQPage schema.org
 * ============================================================
 * Los precios salen de lib/pricing.ts para no contradecir la
 * sección de precios, las propuestas ni a Alma.
 * Server component: cero JS, <details> nativo.
 */

import { FaChevronDown, FaWhatsapp } from "react-icons/fa";
import {
  CAPACIDADES_PAGO,
  HORA_EXTRA,
  PLANES_MANTENIMIENTO,
  PLAN_POR_ID,
  formatearCOP,
  formatearUSD,
} from "@/lib/pricing";

const LANDING = PLAN_POR_ID.landing;
const ECOMMERCE = PLAN_POR_ID.ecommerce;
const SAAS = PLAN_POR_ID.saas;

const FAQS = [
  {
    q: "¿Cuánto cuesta una página web en Colombia?",
    a: `Depende el alcance: una landing page profesional parte desde ${formatearCOP(
      LANDING.desde.cop
    )} COP (entrega en ${LANDING.plazo}), una tienda online desde ${formatearCOP(
      ECOMMERCE.desde.cop
    )} COP (${ECOMMERCE.plazo}) y un SaaS o sistema a medida desde ${formatearCOP(
      SAAS.desde.cop
    )} COP (${SAAS.plazo}). Cada proyecto se cotiza según tus necesidades: en menos de 24 horas hábiles recibes una primera orientación sobre alcance, tiempo e inversión, sin compromiso. La cotización definitiva se prepara después de conocer tus necesidades.`,
  },
  {
    q: "¿Cuánto cuesta una tienda online en Colombia?",
    a: `Una tienda online con catálogo, carrito y pasarela de pago parte desde ${formatearCOP(
      ECOMMERCE.desde.cop
    )} COP (entrega en ${ECOMMERCE.plazo}). Incluye ${ECOMMERCE.soporteMeses} meses de soporte post-lanzamiento según el plan.`,
  },
  {
    q: "¿Cuánto cuesta un SaaS o sistema a medida?",
    a: `Un SaaS o sistema a medida parte desde ${formatearCOP(
      SAAS.desde.cop
    )} COP (entrega estimada en ${SAAS.plazo}) e incluye ${SAAS.soporteMeses} meses de soporte post-lanzamiento según el plan.`,
  },
  {
    q: "¿Cuánto tarda el desarrollo de mi proyecto?",
    a: `Una landing page está lista en ${LANDING.plazo}, una tienda online en ${ECOMMERCE.plazo} y un SaaS o sistema a medida en ${SAAS.plazo}. El plazo exacto se confirma en tu propuesta escrita, y durante el desarrollo ves avances reales.`,
  },
  {
    q: "¿Qué incluye el soporte post-lanzamiento?",
    a: `El soporte post-lanzamiento incluido depende del tipo de proyecto: ${LANDING.soporteMeses} mes para landing pages, ${ECOMMERCE.soporteMeses} meses para e-commerce y ${SAAS.soporteMeses} meses para SaaS y sistemas a medida. Después de ese periodo puedes contratar uno de nuestros tres planes de mantenimiento mensual: ${PLANES_MANTENIMIENTO.map(
      (m) =>
        `${m.nombre.replace(
          "Mantenimiento ",
          ""
        )} (${formatearCOP(m.desde.cop)} COP / ${formatearUSD(
          m.desde.usd
        )} USD al mes, con ${m.horas} hora${m.horas === 1 ? "" : "s"} incluidas)`
    ).join(
      ", "
    )}. Cada plan incluye horas de soporte y mantenimiento según sus condiciones. La hora adicional fuera de plan cuesta ${formatearCOP(
      HORA_EXTRA.cop
    )} COP / ${formatearUSD(HORA_EXTRA.usd)} USD.`,
  },
  {
    q: "¿Cómo se pagan los proyectos?",
    a: "Los pagos se estructuran por hitos: un anticipo para iniciar el proyecto y el saldo contra la entrega y la aprobación. Las condiciones exactas (porcentajes, medios y fechas) las definen la propuesta. En Colombia se usan transferencia bancaria o link de pago Wompi (tarjeta/PSE); para clientes internacionales el medio se acuerda en la propuesta.",
  },
  {
    q: "¿Puedo recibir pagos con Wompi, PSE, Efecty o Stripe?",
    a: `${CAPACIDADES_PAGO.resumen} ${CAPACIDADES_PAGO.proceso} El proveedor final depende del país y de la cuenta que uses; por eso lo confirmamos antes de implementar. ${CAPACIDADES_PAGO.limite}`,
  },
  {
    q: "¿Atienden solo a clientes de Colombia?",
    a: `No. Trabajamos 100% remoto con clientes de cualquier país. La comunicación es directa por WhatsApp o videollamada, y para clientes internacionales los precios se manejan en USD (desde ${formatearUSD(
      LANDING.desde.usd
    )} USD una landing), con el mismo estándar de calidad y entrega.`,
  },
  {
    q: "¿Qué servicios ofrece Indexxel?",
    a: "Seis servicios con páginas propias: diseño y desarrollo web, tiendas online, plataformas SaaS y sistemas a medida, software empresarial a medida, automatización e inteligencia artificial, y aplicaciones móviles. Explora todos en la sección de servicios.",
  },
  {
    q: "¿Qué necesito para empezar?",
    a: "Solo una conversación. Cuéntanos tu idea por WhatsApp o por el formulario de cotización, y en menos de 24 horas hábiles recibes una primera orientación con alcance, plazo e inversión estimados. La cotización definitiva se prepara después de conocer tus necesidades. No necesitas tener nada técnico resuelto: de eso nos encargamos nosotros.",
  },
  {
    q: "¿Nada se publica de mis proyectos sin aprobación?",
    a: "Correcto: ningún caso de estudio, testimonio o dato de un cliente se publica sin su autorización explícita.",
  },
  {
    q: "¿Dónde veo los proyectos en producción, demo funcional o publicada?",
    a: "En la sección de proyectos: cada caso indica su estado (cliente real en producción, producto propio con demo en vivo o publicada, o demo funcional).",
  },
];

export default function Faq() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <section id="faq" className="w-full px-6 md:px-10 lg:px-16 xl:px-20 py-16 max-w-[1480px] mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="text-center mb-10">
        <h2 className="text-3xl font-semibold mb-3">
          Preguntas{" "}
          <span className="bg-gradient-to-r from-acento to-acento bg-clip-text text-transparent">
            frecuentes
          </span>
        </h2>
        <p className="text-tinta-suave text-sm">
          Lo que todas preguntan antes de arrancar un proyecto. Si te queda
          alguna duda, la resolvemos hoy mismo.
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((f) => (
          <details
            key={f.q}
            className="group bg-superficie border border-borde rounded-xl overflow-hidden hover:border-borde-fuerte transition-colors"
          >
            <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4 text-sm md:text-base font-semibold text-tinta [&::-webkit-details-marker]:hidden">
              <span>{f.q}</span>
              <FaChevronDown className="text-acento text-xs flex-shrink-0 transition-transform duration-300 group-open:rotate-180" />
            </summary>
            <p className="px-5 pb-5 text-tinta text-sm md:text-[15px] leading-relaxed max-w-3xl">
              {f.a}
            </p>
          </details>
        ))}
      </div>

      <div className="text-center mt-8">
        <a
          href="https://wa.me/573236723179?text=Hola%2C%20tengo%20una%20pregunta%20sobre%20el%20servicio%20%F0%9F%98%8A"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-tinta hover:text-acento transition-colors"
        >
          <FaWhatsapp className="text-[#25D366]" />
          ¿Otra duda? Escríbanos por WhatsApp y la resolvemos hoy mismo
        </a>
      </div>
    </section>
  );
}
