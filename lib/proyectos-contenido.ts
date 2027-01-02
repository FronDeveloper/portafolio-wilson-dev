/**
 * Contenido público de proyectos / soluciones (ES / EN).
 *
 * Las tarjetas ya no muestran tecnologías ni etiquetas como "Demo funcional".
 * Cada ficha se presenta como:
 *   - "Caso de éxito": proyecto real publicado para un cliente.
 *   - "Solución lista para implementar": producto propio o demo funcional
 *     que se puede probar y adaptar a otro negocio.
 *
 * Las páginas de detalle en español (/projects/[slug]) siguen siendo las
 * originales; las inglesas (/en/projects/[slug]) usan estos datos.
 */

import type { Locale } from "./i18n";

export type TipoProyectoPublico = "caso" | "solucion";
export type TemaVisualProyecto = "azul" | "oscuro" | "verde" | "neutro";

const PORTADAS: Record<string, string> = {
  "fuzychat-ai": "fuzychat-ai",
  pisarte: "pisarte",
  faebo: "faebo",
  flowbill: "flowbill",
  "minimo-studio": "minimo-studio",
  "agenda-pro": "agenda-pro",
  saberly: "saberly",
  "insightai-dashboard": "insightai-dashboard",
  rpg: "rpg-app",
};

export interface ProyectoContenido {
  title: string;
  description: string;
  problem: string;
  solution: string;
  facts: string[];
}

export interface ProyectoItem {
  slug: string;
  image: string;
  gallery?: string[];
  temaVisual?: TemaVisualProyecto;
  liveUrl?: string;
  tipo: TipoProyectoPublico;
  es: ProyectoContenido;
  en: ProyectoContenido;
}

export const PROYECTOS_CONTENIDO: ProyectoItem[] = [
  {
    slug: "fuzychat-ai",
    image: "/images/fuzychat-ai.png",
    liveUrl: "https://fuzychat.vercel.app",
    tipo: "solucion",
    es: {
      title: "Asistente con IA para WhatsApp",
      description:
        "Responde automáticamente las preguntas de tus clientes, califica interesados y deriva a una persona cuando hace falta. Puedes probarlo en vivo.",
      problem:
        "Los mensajes se acumulan y los clientes se van antes de recibir respuesta; atender bien fuera de horario parece imposible.",
      solution:
        "Creamos un asistente conectado a la API oficial de WhatsApp Business que responde con la información del negocio, guarda las conversaciones y pasa a una persona cuando el caso lo necesita.",
      facts: [
        "Responde 24/7 con la información de tu negocio",
        "Deriva a una persona en los casos importantes",
        "Guarda el historial de conversaciones",
      ],
    },
    en: {
      title: "AI assistant for WhatsApp",
      description:
        "Answers your customers' questions automatically, qualifies leads and hands over to a person when needed. You can try the live demo.",
      problem:
        "Messages pile up and customers leave before getting an answer; serving them well outside business hours feels impossible.",
      solution:
        "We built an assistant connected to the official WhatsApp Business API that replies with your business information, saves conversations and hands over to a human when needed.",
      facts: [
        "Replies 24/7 with your business information",
        "Hands over to a person for important cases",
        "Keeps a history of every conversation",
      ],
    },
  },
  {
    slug: "pisarte",
    image: "/images/pisarte.jpg",
    temaVisual: "oscuro",
    liveUrl: "https://pisarteoficial.com",
    tipo: "caso",
    es: {
      title: "Tienda online de calzado Pisarte",
      description:
        "Tienda virtual en producción para vender calzado: catálogo, carrito y pagos en línea.",
      problem:
        "El negocio necesitaba vender sus productos de calzado en línea sin complicaciones técnicas.",
      solution:
        "Desarrollamos una tienda completa con catálogo, carrito, pagos en línea y una experiencia de compra clara desde el celular.",
      facts: [
        "Catálogo con categorías y detalle de producto",
        "Carrito de compras y pago en línea",
        "Publicada y vendiendo en pisarteoficial.com",
      ],
    },
    en: {
      title: "Pisarte online shoe store",
      description:
        "A live online store selling shoes: catalog, cart and online payments.",
      problem:
        "The business needed to sell its shoes online without technical complications.",
      solution:
        "We built a complete store with catalog, cart, online payments and a clear shopping experience on mobile.",
      facts: [
        "Catalog with categories and product pages",
        "Shopping cart and online checkout",
        "Live and selling at pisarteoficial.com",
      ],
    },
  },
  {
    slug: "faebo",
    image: "/images/faebo.jpg",
    temaVisual: "verde",
    liveUrl: "https://fundacionfaebo.com",
    tipo: "caso",
    es: {
      title: "Sitio institucional Fundación FAEBO",
      description:
        "Sitio publicado para una fundación social colombiana: proyectos, galería, blog y donaciones.",
      problem:
        "La fundación no tenía presencia digital ni un canal claro para recibir apoyo.",
      solution:
        "Creamos un sitio institucional cercano y confiable, con galería, blog y un canal de donaciones, publicado en fundacionfaebo.com.",
      facts: [
        "Presenta programas y proyectos de la fundación",
        "Canal de contacto y donaciones en línea",
        "Publicado en fundacionfaebo.com",
      ],
    },
    en: {
      title: "Fundación FAEBO institutional website",
      description:
        "A live website for a Colombian social foundation: programs, gallery, blog and donations.",
      problem:
        "The foundation had no digital presence and no clear channel to receive support.",
      solution:
        "We built a warm, trustworthy institutional website with a gallery, blog and donation channel, published at fundacionfaebo.com.",
      facts: [
        "Presents the foundation's programs and projects",
        "Contact channel and online donations",
        "Live at fundacionfaebo.com",
      ],
    },
  },
  {
    slug: "flowbill",
    image: "/images/flowbill.jpg",
    gallery: [
      "/images/flowbill-dashboard.png",
      "/images/flowbill-kanban.png",
      "/images/flowbill-invoices.png",
      "/images/flowbill-portal-client.png",
    ],
    temaVisual: "azul",
    liveUrl: "https://flowbill-web.vercel.app",
    tipo: "solucion",
    es: {
      title: "Sistema de gestión y facturación FlowBill",
      description:
        "Proyectos, facturas y clientes en un solo lugar, con un portal para que tus clientes vean su avance.",
      problem:
        "Las agencias pequeñas gestionan proyectos en Excel, facturas en Word y conversaciones con clientes por WhatsApp. Todo queda disperso.",
      solution:
        "Desarrollamos un sistema completo con tablero de proyectos, facturación con impuestos, reportes y un portal donde cada cliente ve su avance, aprueba entregables y descarga facturas.",
      facts: [
        "Tablero de proyectos tipo Kanban",
        "Facturación con impuestos y estados de pago",
        "Portal independiente para clientes",
      ],
    },
    en: {
      title: "FlowBill management and invoicing system",
      description:
        "Projects, invoices and clients in one place, with a portal where your clients can follow progress.",
      problem:
        "Small agencies manage projects in spreadsheets, invoices in Word and client conversations on WhatsApp. Everything ends up scattered.",
      solution:
        "We built a complete system with a project board, tax-ready invoicing, reports and a client portal to follow progress, approve deliverables and download invoices.",
      facts: [
        "Kanban-style project board",
        "Invoicing with taxes and payment status",
        "Separate portal for clients",
      ],
    },
  },
  {
    slug: "minimo-studio",
    image: "/images/minimo-studio.jpg",
    liveUrl: "https://minimo-studio.vercel.app",
    tipo: "solucion",
    es: {
      title: "Tienda online Mínimo Studio",
      description:
        "E-commerce de ropa con catálogo, pagos en línea, inventario y panel de administración.",
      problem:
        "El negocio necesitaba una tienda online moderna para vender ropa con un diseño minimalista.",
      solution:
        "Desarrollamos una tienda completa con catálogo, carrito, pagos con tarjeta y medios locales, cuentas de usuario y un panel para administrar productos e inventario.",
      facts: [
        "Pagos con tarjeta, PSE y otros medios locales",
        "Panel de administración e inventario",
        "Cuentas de usuario y carrito de compras",
      ],
    },
    en: {
      title: "Mínimo Studio online store",
      description:
        "A clothing e-commerce store with catalog, online payments, inventory and an admin dashboard.",
      problem:
        "The business needed a modern online store to sell clothing with a minimalist design.",
      solution:
        "We built a complete store with catalog, cart, card and local payment methods, user accounts and a dashboard to manage products and inventory.",
      facts: [
        "Card, PSE and other local payment methods",
        "Admin dashboard and inventory management",
        "User accounts and shopping cart",
      ],
    },
  },
  {
    slug: "agenda-pro",
    image: "/images/agenda-pro.jpg",
    liveUrl: "https://agenda-procol.vercel.app",
    tipo: "solucion",
    es: {
      title: "Agenda de citas AgendaPro",
      description:
        "Sistema de reservas en línea con calendario, recordatorios automáticos y portal para tus clientes.",
      problem:
        "Los negocios locales necesitan gestionar citas sin sistemas complejos ni costosos.",
      solution:
        "Desarrollamos un sistema con calendario interactivo, página de reservas para clientes y recordatorios automáticos por correo y WhatsApp.",
      facts: [
        "Calendario interactivo de citas",
        "Recordatorios automáticos por correo y WhatsApp",
        "Página de reservas para tus clientes",
      ],
    },
    en: {
      title: "AgendaPro appointment booking",
      description:
        "An online booking system with calendar, automatic reminders and a portal for your customers.",
      problem:
        "Local businesses need to manage appointments without complex or expensive systems.",
      solution:
        "We built a system with an interactive calendar, a customer booking page and automatic reminders by email and WhatsApp.",
      facts: [
        "Interactive appointment calendar",
        "Automatic email and WhatsApp reminders",
        "Booking page for your customers",
      ],
    },
  },
  {
    slug: "saberly",
    image: "/images/saberly.jpg",
    temaVisual: "azul",
    liveUrl: "https://saberly.co",
    tipo: "solucion",
    es: {
      title: "Plataforma educativa Saberly",
      description:
        "Sitio web y panel de gestión para colegios: comunicación con familias, circulares, admisiones y calificaciones.",
      problem:
        "Los colegios pequeños no tienen presencia digital ni un sistema para comunicarse con las familias; todo se hace por WhatsApp y papel.",
      solution:
        "Desarrollamos una plataforma publicada donde cada colegio tiene su propia página, colores y logo, con portales para docentes, familias y estudiantes.",
      facts: [
        "Cada colegio con su propia página y logo",
        "Portales para docentes, familias y estudiantes",
        "Circulares, autorizaciones y citas en línea",
      ],
    },
    en: {
      title: "Saberly school platform",
      description:
        "A website and management dashboard for schools: family communication, newsletters, admissions and grades.",
      problem:
        "Small schools have no digital presence or system to communicate with families; everything runs on WhatsApp and paper.",
      solution:
        "We built a live platform where each school has its own page, colours and logo, with portals for teachers, families and students.",
      facts: [
        "Each school with its own page and logo",
        "Portals for teachers, families and students",
        "Newsletters, permissions and online appointments",
      ],
    },
  },
  {
    slug: "insightai-dashboard",
    image: "/images/insightai-dashboard.jpg",
    liveUrl: "https://vitainsight.vercel.app",
    tipo: "solucion",
    es: {
      title: "Panel de ventas e inventario con IA",
      description:
        "Dashboard para tiendas que quieren ver sus ventas, inventario y productos destacados de un vistazo.",
      problem:
        "Los dueños de tiendas necesitan ver sus métricas clave sin conocimientos técnicos.",
      solution:
        "Desarrollamos un panel intuitivo con gráficos interactivos, gestión de inventario y análisis de ventas asistido por inteligencia artificial.",
      facts: [
        "Métricas de ventas e inventario en tiempo real",
        "Gráficos claros para decidir rápido",
        "Análisis asistido por inteligencia artificial",
      ],
    },
    en: {
      title: "AI-powered sales and inventory dashboard",
      description:
        "A dashboard for stores that want to see sales, inventory and top products at a glance.",
      problem:
        "Store owners need to see their key metrics without technical knowledge.",
      solution:
        "We built an intuitive dashboard with interactive charts, inventory management and AI-assisted sales analysis.",
      facts: [
        "Real-time sales and inventory metrics",
        "Clear charts for faster decisions",
        "AI-assisted analysis",
      ],
    },
  },
  {
    slug: "rpg",
    image: "/images/rpg-app.jpg",
    liveUrl:
      "https://play.google.com/store/apps/details?id=com.arisesystem.arise_app",
    tipo: "solucion",
    es: {
      title: "App de entrenamiento ARISE",
      description:
        "Aplicación móvil que convierte el entrenamiento en un juego: niveles, experiencia y misiones diarias.",
      problem:
        "Las apps de fitness no retienen usuarios porque no hay progresión visual ni motivación para volver.",
      solution:
        "Construimos una app donde cada entrenamiento suma experiencia, sube niveles y desbloquea recompensas, publicada en Google Play.",
      facts: [
        "Niveles, experiencia y misiones diarias",
        "Disponible en Google Play",
        "Progreso y hábitos de entrenamiento",
      ],
    },
    en: {
      title: "ARISE fitness app",
      description:
        "A mobile app that turns workouts into a game: levels, experience and daily quests.",
      problem:
        "Fitness apps fail to retain users because there is no visual progression or motivation to come back.",
      solution:
        "We built an app where every workout earns experience, levels up and unlocks rewards — published on Google Play.",
      facts: [
        "Levels, experience and daily quests",
        "Available on Google Play",
        "Progress and workout habits",
      ],
    },
  },
];

/**
 * Selección curada para la home: un caso de presencia digital, un e-commerce,
 * una solución de IA/automatización y una plataforma publicada.
 * El listado completo sigue viviendo en /projects y /en/projects.
 */
export const SLUGS_PROYECTOS_DESTACADOS = [
  "faebo",
  "pisarte",
  "fuzychat-ai",
  "saberly",
];

export function getProyectoContenido(slug: string): ProyectoItem | null {
  return PROYECTOS_CONTENIDO.find((p) => p.slug === slug) || null;
}

export function getContenidoProyecto(
  proyecto: ProyectoItem,
  locale: Locale
): ProyectoContenido {
  return locale === "en" ? proyecto.en : proyecto.es;
}

export function getProyectoPortada(proyecto: ProyectoItem): string {
  const archivo = PORTADAS[proyecto.slug];
  return archivo ? `/images/portadas/${archivo}.webp` : proyecto.image;
}

export function getProyectoPanoramica(proyecto: ProyectoItem): string {
  const archivo = PORTADAS[proyecto.slug];
  return archivo ? `/images/panoramicas/${archivo}.webp` : getProyectoPortada(proyecto);
}

/** Slugs de proyectos con página de detalle propia en español. */
export const SLUGS_PROYECTO = PROYECTOS_CONTENIDO.map((p) => p.slug);
