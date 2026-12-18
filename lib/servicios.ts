/**
 * ============================================================
 * Servicios — catálogo único de los 6 servicios del estudio
 * ============================================================
 * Todo lo que se muestra en /servicios y en las páginas
 * /servicios/[slug] sale de este archivo (problemas, incluye,
 * público, proyecto real relacionado y FAQs).
 *
 * El `tipoCotizar` es la clave que prefiere /cotizar?tipo=...
 */

export interface ServicioFAQ {
  q: string;
  a: string;
}

export interface ServicioProyecto {
  titulo: string;
  tipo: string;
  link: string;
  estado?: string;
}

export interface Servicio {
  slug: string;
  nombre: string;
  icono: string;
  tagline: string;
  descripcion: string;
  problema: string;
  incluye: string[];
  publico: string;
  proyecto: ServicioProyecto | null;
  faqs: ServicioFAQ[];
  /** Clave de cotización que prefiere el CTA (ver lib/pricing.ts). */
  tipoCotizar: string;
}

export const SERVICIOS: Servicio[] = [
  {
    slug: "desarrollo-web",
    nombre: "Diseño y desarrollo web",
    icono: "🌐",
    tagline: "Páginas corporativas, landing pages, portafolios y sitios institucionales.",
    descripcion:
      "Sitios web y aplicaciones web con diseño responsive, SEO básico, formulario de contacto y entregas rápidas.",
    problema:
      "Las páginas web actuales no comunican la oferta ni convierten visitantes en contactos; se construyen con plantillas genéricas y quedan desactualizadas.",
    incluye: [
      "Diseño responsive",
      "Hasta 5 secciones",
      "Formulario de contacto",
      "SEO básico",
      "Entrega en 5-7 días",
      "1 mes de soporte",
    ],
    publico:
      "Empresas, fundaciones y profesionales que necesitan una presencia web clara, funcional y fácil de mantener.",
    proyecto: null,
    faqs: [
      {
        q: "¿Qué tipo de sitio web necesito?",
        a: "Depende del objetivo: una landing o sitio institucional sirve para validar una presencia; una tienda online sirve para vender productos; un sistema a medida sirve para gestionar procesos internos.",
      },
      {
        q: "¿Qué incluye el desarrollo web?",
        a: "Diseño responsive, formulario de contacto, SEO básico y entrega en 5-7 días para una landing. La tienda online y los sistemas a medida tienen sus propias opciones con plazos y alcances distintos.",
      },
    ],
    tipoCotizar: "landing",
  },
  {
    slug: "ecommerce",
    nombre: "Tiendas online y e-commerce",
    icono: "🛒",
    tagline: "Catálogos, carritos, pasarelas de pago, inventarios y paneles de administración.",
    descripcion:
      "Tiendas online con catálogo, carrito, pasarelas de pago según el país y el tipo de cliente, y panel de administración.",
    problema:
      "Vender en línea requiere más que un sitio estático: necesita catálogo, carrito, pasarela de pago y control de inventario.",
    incluye: [
      "Catálogo de productos",
      "Carrito de compras",
      "Integración de pagos",
      "Panel de administración",
      "Optimización de conversiones",
      "3 meses de soporte",
    ],
    publico:
      "Empresas que venden productos físicos o digitales y quieren vender en línea sin gestionar infraestructura propia.",
    proyecto: {
      titulo: "Mínimo Studio",
      tipo: "E-commerce",
      link: "/projects/minimo-studio",
      estado: "Demo funcional",
    },
    faqs: [
      {
        q: "¿Qué pasarelas de pago integramos?",
        a: "En Colombia: Wompi, PSE y Efecty, además de tarjetas de débito y crédito. Internacionalmente: Stripe, PayPal o Mercado Pago. La pasarela se elige según tu cuenta bancaria y el país del cliente.",
      },
      {
        q: "¿Necesito tener el catálogo listo antes de empezar?",
        a: "Sí. El catálogo de productos se integra en el desarrollo; puedes enviarlo cuando tengas los productos definidos.",
      },
    ],
    tipoCotizar: "ecommerce",
  },
  {
    slug: "saas",
    nombre: "Plataformas SaaS y aplicaciones web",
    icono: "🧩",
    tagline: "Productos por suscripción, portales, dashboards, roles, gestión de usuarios y multiinstitución.",
    descripcion:
      "Plataformas SaaS y aplicaciones web: productos por suscripción, portales, dashboards, roles, gestión de usuarios y multiinstitución, con panel administrativo, base de datos propia y despliegue incluido.",
    problema:
      "Los procesos de negocio dispersos se vuelven frágiles cuando se gestionan con hojas de cálculo o herramientas manuales.",
    incluye: [
      "Desarrollo a medida",
      "Panel de administración",
      "Base de datos y roles",
      "Integraciones y pagos",
      "Despliegue incluido",
      "6 meses de soporte",
    ],
    publico:
      "Empresas y equipos que quieren un sistema propio para gestionar proyectos, clientes, inventario o procesos de forma centralizada.",
    proyecto: {
      titulo: "FlowBill",
      tipo: "SaaS",
      link: "/projects/flowbill",
      estado: "Demo funcional",
    },
    faqs: [
      {
        q: "¿Cómo se diferencia de un sitio web o una tienda online?",
        a: "Un sitio web muestra información; una tienda online vende productos; un SaaS y un sistema a medida guardan datos y los usan para gestionar procesos (proyectos, clientes, facturación, reservas) con usuarios y roles.",
      },
      {
        q: "¿El despliegue está incluido?",
        a: "Sí. El sistema se desarrolla y se despliega, con base de datos propia y roles configurados según el caso.",
      },
    ],
    tipoCotizar: "saas",
  },
  {
    slug: "software-a-medida",
    nombre: "Software empresarial a medida",
    icono: "⚙️",
    tagline: "Desarrollamos sistemas para organizar y administrar las operaciones de tu negocio: gestión de clientes, inventarios, facturación, reservas y procesos internos.",
    descripcion:
      "Sistemas internos y de gestión (CRM, facturación, reservas, inventario) construidos a medida para el proceso de tu negocio.",
    problema:
      "El proceso de la empresa se maneja con varias herramientas desconectadas; se necesitan sistemas que integren los datos y los fluyan en un solo lugar.",
    incluye: [
      "Desarrollo a medida",
      "Panel de administración",
      "Base de datos y roles",
      "Integraciones y pagos",
      "Despliegue incluido",
      "6 meses de soporte",
    ],
    publico:
      "Empresas que quieren un sistema interno para CRM, facturación, reservas o gestión de inventario.",
    proyecto: {
      titulo: "AgendaPro",
      tipo: "Sistema de citas",
      link: "/projects/agenda-pro",
      estado: "Demo funcional",
    },
    faqs: [
      {
        q: "¿El sistema interno reemplaza las herramientas que ya usamos?",
        a: "No se reemplaza por decisión del cliente. Se construye el sistema que resuelve el proceso, y las integraciones con las herramientas existentes se evalúan durante el alcance.",
      },
      {
        q: "¿Quiénes usan el sistema?",
        a: "Depende del caso: puede ser un equipo interno con roles y permisos, o puede incluir un portal para clientes externos.",
      },
    ],
    tipoCotizar: "sistema",
  },
  {
    slug: "automatizacion-ia",
    nombre: "Automatización e inteligencia artificial",
    icono: "🤖",
    tagline: "Asistentes conversacionales, integraciones, automatizaciones comerciales y herramientas inteligentes.",
    descripcion:
      "Asistentes de WhatsApp, chatbots, automatizaciones de procesos y herramientas de inteligencia artificial conectadas a tus datos.",
    problema:
      "Las tareas repetitivas (responder preguntas, registrar datos, generar reportes) consumen tiempo y se hacen de forma manual y inconsistente.",
    incluye: [
      "Desarrollo a medida",
      "Panel de administración",
      "Base de datos y roles",
      "Integraciones y pagos",
      "Despliegue incluido",
      "6 meses de soporte",
    ],
    publico:
      "Empresas que quieren automatizar procesos, atender más rápido por WhatsApp o obtener análisis e informes con inteligencia artificial.",
    proyecto: {
      titulo: "FuzyChat AI",
      tipo: "Asistente de WhatsApp",
      link: "/projects/fuzychat-ai",
      estado: "Producto propio · Demo en vivo",
    },
    faqs: [
      {
        q: "¿Qué tipo de automatización en IA ofrece?",
        a: "Asistentes de WhatsApp conectados por la API oficial de Meta, chatbots con contexto del negocio, automatizaciones de procesos y análisis con inteligencia artificial sobre los datos del negocio.",
      },
      {
        q: "¿Los datos del negocio se usan para entrenar?",
        a: "No se promete. Las herramientas de IA se conectan a los datos que el cliente decida compartir; no se suben datos a terceros sin acordarlo.",
      },
    ],
    tipoCotizar: "automatizacion",
  },
  {
    slug: "apps-moviles",
    nombre: "Aplicaciones móviles",
    icono: "📱",
    tagline: "Aplicaciones Android e iOS y soluciones conectadas con servicios web.",
    descripcion:
      "Aplicaciones móviles (Android e iOS, por ejemplo con Flutter) que conectan con servicios web, bases de datos y APIs propias.",
    problema:
      "Las necesidades de los usuarios móviles (consultas en el celular, registro de actividad, capturas rápidas) no se resuelven con solo una web.",
    incluye: [
      "Desarrollo a medida",
      "Panel de administración",
      "Base de datos y roles",
      "Integraciones y pagos",
      "Despliegue incluido",
      "6 meses de soporte",
    ],
    publico:
      "Empresas y equipos que necesitan una app móvil para Android e iOS, disponible en las tiendas.",
    proyecto: {
      titulo: "ARISE — App RPG Fitness",
      tipo: "App móvil",
      link: "/projects/rpg",
      estado: "Publicada en Google Play",
    },
    faqs: [
      {
        q: "¿Se puede publicar en Google Play y App Store?",
        a: "Sí, si la app está lista para publicar. Las tiendas exigen sus propias verificaciones y reglas de contenido, que se revisan durante el desarrollo.",
      },
      {
        q: "¿Los usuarios pueden usar la app sin la web?",
        a: "Depende del caso. La app puede conectarse a servicios web, bases de datos o APIs propias para ofrecer funcionalidades completas en el celular.",
      },
    ],
    tipoCotizar: "app",
  },
];

export function getServicio(slug: string): Servicio | null {
  return SERVICIOS.find((s) => s.slug === slug) || null;
}

/** Todos los slugs visibles (los 6 servicios). */
export const SLUGS_SERVICIO = SERVICIOS.map((s) => s.slug);

/** Imagen representativa del proyecto real relacionado (cuando existe). */
export const IMAGEN_POR_SLUG: Record<string, string> = {
  "desarrollo-web": "",
  ecommerce: "/images/minimo-studio.jpg",
  saas: "/images/flowbill.jpg",
  "software-a-medida": "/images/agenda-pro.jpg",
  "automatizacion-ia": "/images/fuzychat-ai.png",
  "apps-moviles": "/images/rpg-app.jpg",
};
