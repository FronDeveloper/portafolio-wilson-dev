import type { Locale } from "./i18n";
import {
  CAPACIDADES_PAGO,
  HORA_EXTRA,
  PLANES_MANTENIMIENTO,
  PLAN_POR_ID,
  formatearCOP,
  formatearUSD,
} from "./pricing";

export interface FaqItem {
  q: string;
  a: string;
}

const LANDING = PLAN_POR_ID.landing;
const ECOMMERCE = PLAN_POR_ID.ecommerce;
const SAAS = PLAN_POR_ID.saas;

export function getFaqs(locale: Locale): FaqItem[] {
  if (locale === "en") {
    return [
      {
        q: "How much does a website or an online store cost?",
        a: `It depends on scope: a professional website starts at ${formatearUSD(
          LANDING.desde.usd
        )} USD (${formatearCOP(LANDING.desde.cop)} COP, delivered in ${
          LANDING.plazo
        }), an online store starts at ${formatearUSD(
          ECOMMERCE.desde.usd
        )} USD (${formatearCOP(ECOMMERCE.desde.cop)} COP, ${
          ECOMMERCE.plazo
        }) and a custom system or app starts at ${formatearUSD(
          SAAS.desde.usd
        )} USD (${formatearCOP(SAAS.desde.cop)} COP, ${
          SAAS.plazo
        }). Every project is quoted based on your needs: within one business day you receive a first assessment of scope, timeline and investment, with no obligation. The final quote is prepared after we understand your needs.`,
      },
      {
        q: "How much does an online store cost?",
        a: `An online store with catalog, cart and payment gateway starts at ${formatearUSD(
          ECOMMERCE.desde.usd
        )} USD (${formatearCOP(
          ECOMMERCE.desde.cop
        )} COP, delivered in ${ECOMMERCE.plazo}). It includes ${
          ECOMMERCE.soporteMeses
        } months of post-launch support depending on the plan.`,
      },
      {
        q: "How much does a custom system or platform cost?",
        a: `A custom system or platform starts at ${formatearUSD(
          SAAS.desde.usd
        )} USD (${formatearCOP(
          SAAS.desde.cop
        )} COP, estimated delivery ${SAAS.plazo}) and includes ${
          SAAS.soporteMeses
        } months of post-launch support depending on the plan.`,
      },
      {
        q: "How long does it take to launch?",
        a: `A website is ready in ${LANDING.plazo}, an online store in ${ECOMMERCE.plazo} and a custom system or app in ${SAAS.plazo}. The exact timeline is confirmed in your written proposal, and you see real progress during development.`,
      },
      {
        q: "What does post-launch support include?",
        a: `Included support depends on the type of project: ${LANDING.soporteMeses} month for websites, ${ECOMMERCE.soporteMeses} months for online stores and ${SAAS.soporteMeses} months for custom systems and apps. After that you can choose one of our three monthly care plans: ${PLANES_MANTENIMIENTO.map(
          (m) =>
            `${m.nombre} (${formatearCOP(m.desde.cop)} COP / ${formatearUSD(
              m.desde.usd
            )} USD per month, with ${m.horas} hour${
              m.horas === 1 ? "" : "s"
            } included)`
        ).join(
          ", "
        )}. The extra hour outside the plan costs ${formatearCOP(
          HORA_EXTRA.cop
        )} COP / ${formatearUSD(HORA_EXTRA.usd)} USD.`,
      },
      {
        q: "How do I pay for a project?",
        a: "Payments are structured in milestones: a deposit to start and the balance on delivery and approval. Exact percentages, methods and dates are defined in the proposal. In Colombia you can pay by bank transfer or a Wompi payment link (card/PSE); for international clients the method is agreed in the proposal.",
      },
      {
        q: "Can I accept payments with Wompi, PSE, Efecty or Stripe?",
        a: "We integrate payment gateways according to the country, your account and the needs of your project. In Colombia we work with Wompi, PSE, Efecty and cards; internationally with Stripe, PayPal or Mercado Pago. The final provider depends on your country and account, so we confirm it before implementing. We never promise a specific provider before checking that your account allows it.",
      },
      {
        q: "Do you only work with clients in Colombia?",
        a: `No. We work 100% remotely with clients in any country. We communicate directly by WhatsApp, email or video call, and international clients are quoted in USD (websites from ${formatearUSD(
          LANDING.desde.usd
        )} USD), with the same quality and delivery standard.`,
      },
      {
        q: "What does Indexxel offer?",
        a: "We help you launch and grow your business online in three stages: start your digital presence (website or landing page and AI assistant), sell your products online (online store), and automate a business that already sells (custom management systems, web platforms, AI automations and mobile apps). See all solutions on the Solutions page.",
      },
      {
        q: "What do I need to get started?",
        a: "Just a conversation. Tell us your idea on WhatsApp or through the quote form, and within one business day you'll receive a first assessment with scope, timeline and estimated investment. The final quote is prepared after we understand your needs. You don't need anything technical ready: we take care of that.",
      },
      {
        q: "Will anything about my project be published without approval?",
        a: "Never. No case study, testimonial or client detail is published without explicit permission.",
      },
      {
        q: "Where can I see real examples?",
        a: "On the Work page you'll find success stories and solutions ready to implement. Live projects and demos are clearly labelled so you know what you can try today.",
      },
    ];
  }

  return [
    {
      q: "¿Cuánto cuesta una página web o una tienda online?",
      a: `Depende del alcance: una página web profesional parte desde ${formatearCOP(
        LANDING.desde.cop
      )} COP (entrega en ${LANDING.plazo}), una tienda online desde ${formatearCOP(
        ECOMMERCE.desde.cop
      )} COP (${ECOMMERCE.plazo}) y un sistema o app a medida desde ${formatearCOP(
        SAAS.desde.cop
      )} COP (${SAAS.plazo}). Cada proyecto se cotiza según tus necesidades: en menos de 24 horas hábiles recibes una primera orientación sobre alcance, tiempo e inversión, sin compromiso. La cotización definitiva se prepara después de conocer tus necesidades.`,
    },
    {
      q: "¿Cuánto cuesta una tienda online?",
      a: `Una tienda online con catálogo, carrito y pasarela de pago parte desde ${formatearCOP(
        ECOMMERCE.desde.cop
      )} COP (entrega en ${ECOMMERCE.plazo}). Incluye ${
        ECOMMERCE.soporteMeses
      } meses de soporte post-lanzamiento según el plan.`,
    },
    {
      q: "¿Cuánto cuesta un sistema o una plataforma a medida?",
      a: `Un sistema o una plataforma a medida parte desde ${formatearCOP(
        SAAS.desde.cop
      )} COP (entrega estimada en ${SAAS.plazo}) e incluye ${
        SAAS.soporteMeses
      } meses de soporte post-lanzamiento según el plan.`,
    },
    {
      q: "¿Cuánto tarda el desarrollo de mi proyecto?",
      a: `Una página web está lista en ${LANDING.plazo}, una tienda online en ${ECOMMERCE.plazo} y un sistema o app a medida en ${SAAS.plazo}. El plazo exacto se confirma en tu propuesta escrita, y durante el desarrollo ves avances reales.`,
    },
    {
      q: "¿Qué incluye el soporte post-lanzamiento?",
      a: `El soporte post-lanzamiento incluido depende del tipo de proyecto: ${LANDING.soporteMeses} mes para páginas web, ${ECOMMERCE.soporteMeses} meses para tiendas online y ${SAAS.soporteMeses} meses para sistemas y apps a medida. Después de ese periodo puedes contratar uno de nuestros tres planes de acompañamiento mensual: ${PLANES_MANTENIMIENTO.map(
        (m) =>
          `${m.nombre} (${formatearCOP(m.desde.cop)} COP / ${formatearUSD(
            m.desde.usd
          )} USD al mes, con ${m.horas} hora${
            m.horas === 1 ? "" : "s"
          } incluidas)`
      ).join(
        ", "
      )}. La hora adicional fuera de plan cuesta ${formatearCOP(
        HORA_EXTRA.cop
      )} COP / ${formatearUSD(HORA_EXTRA.usd)} USD.`,
    },
    {
      q: "¿Cómo se pagan los proyectos?",
      a: "Los pagos se estructuran por hitos: un anticipo para iniciar el proyecto y el saldo contra la entrega y la aprobación. Las condiciones exactas (porcentajes, medios y fechas) las define la propuesta. En Colombia se usan transferencia bancaria o link de pago Wompi (tarjeta/PSE); para clientes internacionales el medio se acuerda en la propuesta.",
    },
    {
      q: "¿Puedo recibir pagos con Wompi, PSE, Efecty o Stripe?",
      a: `${CAPACIDADES_PAGO.resumen} ${CAPACIDADES_PAGO.proceso} El proveedor final depende del país y de la cuenta que uses; por eso lo confirmamos antes de implementar. ${CAPACIDADES_PAGO.limite}`,
    },
    {
      q: "¿Atienden solo a clientes de Colombia?",
      a: `No. Trabajamos 100% remoto con clientes de cualquier país. La comunicación es directa por WhatsApp, correo o videollamada, y para clientes internacionales los precios se manejan en USD (desde ${formatearUSD(
        LANDING.desde.usd
      )} USD una página web), con el mismo estándar de calidad y entrega.`,
    },
    {
      q: "¿Qué ofrece Indexxel?",
      a: "Te ayudamos a lanzar y hacer crecer tu negocio en internet en tres etapas: iniciar tu presencia digital (página web o landing y asistente con IA), vender tus productos online (tienda online) y automatizar un negocio que ya vende (sistemas de gestión a medida, plataformas web, automatizaciones con IA y aplicaciones móviles). Explora todas las soluciones en la página de Soluciones.",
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
      q: "¿Dónde veo proyectos reales?",
      a: "En la página de Proyectos encontrarás casos de éxito y soluciones listas para implementar, con enlaces a proyectos publicados y demos que puedes probar hoy mismo.",
    },
  ];
}
