/**
 * ============================================================
 * Soluciones y etapas — catálogo único (ES / EN)
 * ============================================================
 * La oferta pública se organiza por la etapa del visitante:
 *
 *   01 Iniciar presencia digital
 *   02 Vender productos online
 *   03 Automatizar un negocio que ya vende
 *   04 Crear tu propia plataforma o aplicación
 *
 * Cada solución conserva su URL /servicios/[slug] (y /en/services/[slug])
 * para no romper enlaces ni posicionamiento. Los textos evitan jerga
 * técnica y hablan de resultados para el negocio.
 *
 * `tipoCotizar` sigue siendo la clave que prefiere /cotizar?tipo=...
 */

import type { Locale } from "./i18n";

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

export interface ServicioContenido {
  nombre: string;
  tagline: string;
  descripcion: string;
  problema: string;
  incluye: string[];
  publico: string;
  faqs: ServicioFAQ[];
}

export type EtapaId = "iniciar" | "vender" | "automatizar" | "producto";

export interface EtapaContenido {
  /** Ancla de la sección en la página de soluciones. */
  ancla: string;
  nombre: string;
  titulo: string;
  subtitulo: string;
  paraQuien: string;
  resultado: string;
  incluye: string[];
}

export interface Etapa {
  id: EtapaId;
  numero: string;
  icono: string;
  /** Slugs de soluciones que se muestran como tarjetas en esta etapa. */
  servicios: string[];
  /** Slugs que se ofrecen como complemento (enlace secundario). */
  complementos: string[];
  es: EtapaContenido;
  en: EtapaContenido;
}

export interface Servicio {
  slug: string;
  icono: string;
  etapa: EtapaId;
  /** Clave de cotización que prefiere el CTA (ver lib/pricing.ts). */
  tipoCotizar: string;
  /** Contenido en español (campos planos por compatibilidad). */
  nombre: string;
  tagline: string;
  descripcion: string;
  problema: string;
  incluye: string[];
  publico: string;
  proyecto: ServicioProyecto | null;
  faqs: ServicioFAQ[];
  /** Contenido completo en inglés. */
  en: ServicioContenido;
}

/* ------------------------------------------------------------
 * Etapas del visitante
 * ---------------------------------------------------------- */

export const ETAPAS: Etapa[] = [
  {
    id: "iniciar",
    numero: "01",
    icono: "🌱",
    servicios: ["desarrollo-web"],
    complementos: ["automatizacion-ia"],
    es: {
      ancla: "iniciar",
      nombre: "Inicia tu presencia digital",
      titulo: "Todavía no tienes web o la que tienes no te representa",
      subtitulo:
        "Sal a internet con una presencia clara que explique qué haces, genere confianza y convierta visitantes en clientes.",
      paraQuien:
        "Emprendimientos nuevos, profesionales independientes y negocios locales que quieren empezar con buen pie.",
      resultado:
        "Una página web publicada, rápida y pensada para que te contacten; si quieres, con un asistente que responda por ti.",
      incluye: [
        "Página web o landing page a medida",
        "Textos y estructura orientados a clientes",
        "Formulario de contacto y botón de WhatsApp",
        "Asistente con IA opcional para responder 24/7",
      ],
    },
    en: {
      ancla: "start",
      nombre: "Start your digital presence",
      titulo: "You don't have a website yet — or the one you have doesn't represent you",
      subtitulo:
        "Get online with a clear presence that explains what you do, builds trust and turns visitors into customers.",
      paraQuien:
        "New ventures, independent professionals and local businesses that want to start on the right foot.",
      resultado:
        "A published, fast website designed to get you contacted — plus an optional AI assistant that answers for you.",
      incluye: [
        "Custom website or landing page",
        "Customer-focused copy and structure",
        "Contact form and WhatsApp button",
        "Optional AI assistant answering 24/7",
      ],
    },
  },
  {
    id: "vender",
    numero: "02",
    icono: "🛒",
    servicios: ["ecommerce"],
    complementos: ["desarrollo-web", "automatizacion-ia"],
    es: {
      ancla: "vender",
      nombre: "Vende tus productos online",
      titulo: "Ya tienes productos y quieres vender por internet sin complicaciones",
      subtitulo:
        "Creamos tu tienda online con catálogo, carrito y pagos para que tus clientes compren cuando quieran, no solo cuando estés disponible.",
      paraQuien:
        "Tiendas físicas, marcas de ropa, cosméticos, alimentos, artesanías y emprendimientos con productos listos para vender.",
      resultado:
        "Una tienda online lista para recibir pedidos y cobrar, con un panel sencillo para administrar productos y ventas.",
      incluye: [
        "Catálogo y carrito de compras",
        "Pasarelas de pago según tu país",
        "Panel para gestionar productos y pedidos",
        "Diseño pensado para convertir visitas en ventas",
      ],
    },
    en: {
      ancla: "sell",
      nombre: "Sell your products online",
      titulo: "You already have products and want to sell online without the headache",
      subtitulo:
        "We build your online store with catalog, cart and payments, so customers can buy whenever they want — not only when you're available.",
      paraQuien:
        "Physical stores, clothing and cosmetics brands, food producers, artisans and ventures with products ready to sell.",
      resultado:
        "An online store ready to take orders and get paid, with a simple dashboard to manage products and sales.",
      incluye: [
        "Product catalog and shopping cart",
        "Payment gateways for your country",
        "Dashboard to manage products and orders",
        "Design built to turn visits into sales",
      ],
    },
  },
  {
    id: "automatizar",
    numero: "03",
    icono: "⚙️",
    servicios: ["software-a-medida", "automatizacion-ia"],
    complementos: [],
    es: {
      ancla: "automatizar",
      nombre: "Automatiza un negocio que ya vende",
      titulo: "Tu negocio ya vende y necesitas orden, tiempo y más capacidad",
      subtitulo:
        "Digitalizamos y automatizamos la operación para que dejes de hacer tareas repetitivas y puedas atender más clientes sin crecer en desorden.",
      paraQuien:
        "Pymes, agencias, clínicas, colegios y negocios con clientes o procesos que ya no caben en hojas de cálculo, WhatsApp y memoria.",
      resultado:
        "Sistemas, automatizaciones y asistentes con IA que trabajan con tu equipo todos los días y crecen contigo.",
      incluye: [
        "Sistemas de gestión y paneles a medida",
        "Asistentes de WhatsApp e IA disponibles 24/7",
        "Automatizaciones entre tus herramientas",
        "Integraciones con lo que ya usas",
      ],
    },
    en: {
      ancla: "automate",
      nombre: "Automate a business that already sells",
      titulo: "Your business is selling and you need order, time and more capacity",
      subtitulo:
        "We digitise and automate your operation so you can stop repeating manual tasks and serve more customers without growing into chaos.",
      paraQuien:
        "Small and mid-sized companies, agencies, clinics, schools and businesses whose customers or processes no longer fit in spreadsheets, WhatsApp and memory.",
      resultado:
        "Systems, automations and AI assistants that work with your team every day and grow with you.",
      incluye: [
        "Custom management systems and dashboards",
        "WhatsApp and AI assistants available 24/7",
        "Automations between your tools",
        "Integrations with the tools you already use",
      ],
    },
  },
  {
    id: "producto",
    numero: "04",
    icono: "🚀",
    servicios: ["saas", "apps-moviles"],
    complementos: ["desarrollo-web", "software-a-medida"],
    es: {
      ancla: "producto",
      nombre: "Crea tu propia plataforma o aplicación",
      titulo: "Tienes una idea o un proceso que merece su propio producto digital",
      subtitulo:
        "Convertimos tu idea o la forma en que opera tu negocio en una plataforma web o aplicación móvil, con usuarios, paneles y pagos si los necesitas.",
      paraQuien:
        "Emprendedores con una idea de producto digital, empresas que quieren lanzar un servicio por suscripción y negocios que necesitan su propia app.",
      resultado:
        "Una plataforma o aplicación publicada, con la identidad de tu negocio y lista para que tus usuarios empiecen a usarla.",
      incluye: [
        "Plataforma web con usuarios y roles",
        "Aplicación móvil para Android e iOS",
        "Paneles de administración a medida",
        "Acompañamiento en publicación y lanzamiento",
      ],
    },
    en: {
      ancla: "product",
      nombre: "Build your own platform or app",
      titulo: "You have an idea or a process that deserves its own digital product",
      subtitulo:
        "We turn your idea or the way your business operates into a web platform or mobile app, with users, dashboards and payments if you need them.",
      paraQuien:
        "Entrepreneurs with a digital product idea, companies launching a subscription service and businesses that need their own app.",
      resultado:
        "A published platform or app, with your brand and ready for your users to start using it.",
      incluye: [
        "Web platform with users and roles",
        "Mobile app for Android and iOS",
        "Custom admin dashboards",
        "Support through publishing and launch",
      ],
    },
  },
];

/* ------------------------------------------------------------
 * Soluciones (6 slugs históricos, contenido reescrito)
 * ---------------------------------------------------------- */

export const SERVICIOS: Servicio[] = [
  {
    slug: "desarrollo-web",
    icono: "🌐",
    etapa: "iniciar",
    tipoCotizar: "landing",
    nombre: "Página web profesional",
    tagline:
      "Landing pages, páginas corporativas y portafolios que explican tu negocio y generan confianza.",
    descripcion:
      "Diseñamos y publicamos una página web clara, rápida y adaptada a celulares, pensada para que tus clientes entiendan qué haces y te contacten.",
    problema:
      "Todavía no tienes presencia digital, o tu página actual no comunica lo que haces, no se ve bien en el celular y no te trae clientes.",
    incluye: [
      "Diseño a medida, sin plantillas genéricas",
      "Textos y estructura orientados a convertir",
      "Adaptada a celulares y rápida de cargar",
      "Formulario de contacto y botón de WhatsApp",
      "SEO básico para que te encuentren",
      "Entrega en 5-7 días para una landing",
      "1 mes de soporte incluido",
    ],
    publico:
      "Emprendimientos nuevos, profesionales independientes, negocios locales y pymes que quieren empezar con una presencia digital profesional.",
    proyecto: null,
    faqs: [
      {
        q: "¿Necesito tener textos e imágenes listos para empezar?",
        a: "No hace falta. Te ayudamos a ordenar la información y definir la estructura; tú nos compartes lo que tienes y nosotros proponemos los textos. Si tienes logo, colores o fotos, los usamos.",
      },
      {
        q: "¿La página queda preparada para que me encuentren en Google?",
        a: "Sí. Incluimos SEO básico: títulos y descripciones, estructura correcta, velocidad y enlaces internos. Si quieres posicionamiento avanzado, lo evaluamos como un servicio aparte.",
      },
    ],
    en: {
      nombre: "Professional website",
      tagline:
        "Landing pages, company websites and portfolios that explain your business and build trust.",
      descripcion:
        "We design and publish a clear, fast, mobile-friendly website so customers understand what you do and get in touch.",
      problema:
        "You don't have a digital presence yet — or your current website doesn't communicate what you do, looks wrong on phones and brings no customers.",
      incluye: [
        "Custom design, no generic templates",
        "Copy and structure built to convert",
        "Mobile-friendly and fast to load",
        "Contact form and WhatsApp button",
        "Basic SEO so people can find you",
        "Delivered in 5–7 days for a landing page",
        "1 month of support included",
      ],
      publico:
        "New ventures, independent professionals, local businesses and small companies that want to start with a professional digital presence.",
      faqs: [
        {
          q: "Do I need to have copy and images ready before we start?",
          a: "No. We help you organise the information and define the structure; you share what you have and we draft the copy. If you already have a logo, colours or photos, we'll use them.",
        },
        {
          q: "Will the website be ready for people to find me on Google?",
          a: "Yes. We include basic SEO: titles and descriptions, proper structure, speed and internal links. If you want advanced search positioning, we can assess it as a separate service.",
        },
      ],
    },
  },
  {
    slug: "ecommerce",
    icono: "🛒",
    etapa: "vender",
    tipoCotizar: "ecommerce",
    nombre: "Tienda online que vende",
    tagline:
      "Catálogo, carrito, pagos y panel de administración para vender tus productos por internet.",
    descripcion:
      "Creamos tu tienda online a medida: tus clientes ven tus productos, pagan en línea y tú administras pedidos e inventario desde un panel sencillo.",
    problema:
      "Quieres vender por internet, pero un catálogo en redes sociales no alcanza: necesitas carrito, pagos confiables y una forma ordenada de gestionar pedidos.",
    incluye: [
      "Catálogo de productos con fotos y variantes",
      "Carrito de compras y cálculo de envíos",
      "Pasarelas de pago según tu país (Wompi, PSE, Stripe, PayPal u otras)",
      "Panel para administrar productos, pedidos e inventario",
      "Diseño pensado para convertir visitas en ventas",
      "3 meses de soporte incluido",
    ],
    publico:
      "Tiendas físicas, marcas de ropa, cosméticos, alimentos, artesanías y emprendimientos con productos listos para vender.",
    proyecto: {
      titulo: "Mínimo Studio",
      tipo: "Tienda online",
      link: "/projects/minimo-studio",
      estado: "Solución lista para implementar",
    },
    faqs: [
      {
        q: "¿Qué pasarelas de pago integran?",
        a: "En Colombia: Wompi, PSE y Efecty, además de tarjetas de débito y crédito. Internacionalmente: Stripe, PayPal o Mercado Pago. La pasarela se elige según tu cuenta bancaria y el país de tus clientes.",
      },
      {
        q: "¿Necesito tener el catálogo listo antes de empezar?",
        a: "No necesitas tenerlo perfecto, pero sí los productos definidos. Durante el proyecto te ayudamos a organizar el catálogo y las fotos para que la tienda se vea profesional desde el lanzamiento.",
      },
    ],
    en: {
      nombre: "Online store that sells",
      tagline:
        "Catalog, cart, payments and an admin dashboard to sell your products online.",
      descripcion:
        "We build your custom online store: customers browse your products, pay online and you manage orders and inventory from a simple dashboard.",
      problema:
        "You want to sell online, but a social media catalog isn't enough: you need a cart, reliable payments and an organised way to manage orders.",
      incluye: [
        "Product catalog with photos and variants",
        "Shopping cart and shipping calculation",
        "Payment gateways for your country (Wompi, PSE, Stripe, PayPal and others)",
        "Dashboard to manage products, orders and inventory",
        "Design built to turn visits into sales",
        "3 months of support included",
      ],
      publico:
        "Physical stores, clothing and cosmetics brands, food producers, artisans and ventures with products ready to sell.",
      faqs: [
        {
          q: "Which payment gateways do you integrate?",
          a: "In Colombia: Wompi, PSE and Efecty, plus debit and credit cards. Internationally: Stripe, PayPal or Mercado Pago. We choose the gateway based on your bank account and your customers' country.",
        },
        {
          q: "Do I need my catalog ready before we start?",
          a: "It doesn't have to be perfect, but your products should be defined. During the project we help you organise the catalog and photos so the store looks professional from launch day.",
        },
      ],
    },
  },
  {
    slug: "saas",
    icono: "🧩",
    etapa: "producto",
    tipoCotizar: "saas",
    nombre: "Plataforma web para tu operación",
    tagline:
      "Portales, dashboards y productos por suscripción con usuarios, roles y pagos.",
    descripcion:
      "Convertimos tu proceso o idea en una plataforma web propia: cada usuario entra con su cuenta, ve lo que le corresponde y trabaja desde cualquier lugar.",
    problema:
      "Tu operación ya no cabe en hojas de cálculo o grupos de WhatsApp; necesitas un solo lugar con accesos por rol y datos confiables.",
    incluye: [
      "Desarrollo a medida de tu plataforma",
      "Inicio de sesión y roles por tipo de usuario",
      "Panel de administración",
      "Base de datos propia y segura",
      "Integraciones y pagos si aplica",
      "Despliegue incluido",
      "6 meses de soporte incluido",
    ],
    publico:
      "Empresas y equipos que quieren centralizar clientes, proyectos, inventario o procesos en una plataforma propia, o lanzar un producto por suscripción.",
    proyecto: {
      titulo: "FlowBill",
      tipo: "Plataforma de gestión",
      link: "/projects/flowbill",
      estado: "Solución lista para implementar",
    },
    faqs: [
      {
        q: "¿En qué se diferencia de una página web o una tienda online?",
        a: "Una página web presenta tu negocio; una tienda online vende productos. Una plataforma web guarda información y la usa para gestionar procesos (proyectos, clientes, facturación, reservas) con distintos usuarios y permisos.",
      },
      {
        q: "¿El lanzamiento de la plataforma está incluido?",
        a: "Sí. Desarrollamos, publicamos y dejamos la plataforma funcionando con su base de datos y roles configurados según tu caso.",
      },
    ],
    en: {
      nombre: "Web platform for your operation",
      tagline:
        "Portals, dashboards and subscription products with users, roles and payments.",
      descripcion:
        "We turn your process or idea into your own web platform: each user signs in, sees what they need and works from anywhere.",
      problema:
        "Your operation no longer fits in spreadsheets or WhatsApp groups; you need one place with role-based access and reliable data.",
      incluye: [
        "Custom development of your platform",
        "Sign-in and roles for each type of user",
        "Admin dashboard",
        "Your own secure database",
        "Integrations and payments when needed",
        "Deployment included",
        "6 months of support included",
      ],
      publico:
        "Companies and teams that want to centralise customers, projects, inventory or processes in their own platform — or launch a subscription product.",
      faqs: [
        {
          q: "How is it different from a website or an online store?",
          a: "A website presents your business; an online store sells products. A web platform stores information and uses it to manage processes (projects, customers, invoicing, bookings) with different users and permissions.",
        },
        {
          q: "Is launching the platform included?",
          a: "Yes. We build it, publish it and leave it running with its database and roles configured for your case.",
        },
      ],
    },
  },
  {
    slug: "software-a-medida",
    icono: "🗂️",
    etapa: "automatizar",
    tipoCotizar: "sistema",
    nombre: "Sistema de gestión a medida",
    tagline:
      "Organiza clientes, inventario, reservas, facturación y procesos internos en un solo lugar.",
    descripcion:
      "Diseñamos el sistema que tu operación necesita, adaptado a la forma en que realmente trabajas, para reemplazar hojas de cálculo y tareas manuales.",
    problema:
      "Tu negocio funciona con varias herramientas desconectadas y tareas repetitivas; la información se pierde y cada vez cuesta más atender bien.",
    incluye: [
      "Análisis de tu proceso actual",
      "Sistema a medida para tu operación",
      "Paneles de administración claros",
      "Usuarios y permisos",
      "Integraciones con lo que ya usas",
      "Publicación y capacitación de tu equipo",
      "6 meses de soporte incluido",
    ],
    publico:
      "Pymes y negocios en crecimiento que necesitan ordenar clientes, inventario, reservas, facturación o procesos internos.",
    proyecto: {
      titulo: "AgendaPro",
      tipo: "Sistema de citas y reservas",
      link: "/projects/agenda-pro",
      estado: "Solución lista para implementar",
    },
    faqs: [
      {
        q: "¿El sistema reemplaza las herramientas que ya usamos?",
        a: "No tiene que reemplazarlas todas. Construimos el sistema que resuelve tu proceso y evaluamos durante el alcance qué integraciones con tus herramientas actuales tienen sentido.",
      },
      {
        q: "¿Quiénes pueden usar el sistema?",
        a: "Depende del caso: puede ser para un equipo interno con roles y permisos, o incluir un portal para que tus clientes externos consulten o reserven.",
      },
    ],
    en: {
      nombre: "Custom management system",
      tagline:
        "Organise customers, inventory, bookings, invoicing and internal processes in one place.",
      descripcion:
        "We design the system your operation needs, adapted to the way you actually work, to replace spreadsheets and manual tasks.",
      problema:
        "Your business runs on disconnected tools and repetitive tasks; information gets lost and it becomes harder to serve customers well.",
      incluye: [
        "Analysis of your current process",
        "Custom system for your operation",
        "Clear admin dashboards",
        "Users and permissions",
        "Integrations with the tools you already use",
        "Deployment and team training",
        "6 months of support included",
      ],
      publico:
        "Small and mid-sized companies that need to organise customers, inventory, bookings, invoicing or internal processes.",
      faqs: [
        {
          q: "Does the system replace the tools we already use?",
          a: "It doesn't have to replace all of them. We build the system that solves your process and evaluate during scoping which integrations with your current tools make sense.",
        },
        {
          q: "Who can use the system?",
          a: "It depends: it can be for an internal team with roles and permissions, or include a portal where your customers check information or book.",
        },
      ],
    },
  },
  {
    slug: "automatizacion-ia",
    icono: "🤖",
    etapa: "automatizar",
    tipoCotizar: "automatizacion",
    nombre: "Asistente con IA y automatizaciones",
    tagline:
      "Responde por WhatsApp 24/7, atiende mejor a tus clientes y automatiza tareas repetitivas.",
    descripcion:
      "Creamos asistentes con inteligencia artificial conectados a WhatsApp y automatizaciones entre tus herramientas, para atender más rápido sin contratar más personal de atención.",
    problema:
      "Los mensajes se acumulan, respondes horas después y pierdes ventas; además, tu equipo repite las mismas tareas cada día.",
    incluye: [
      "Asistente de WhatsApp con IA que responde 24/7",
      "Respuestas basadas en la información de tu negocio",
      "Derivación a una persona cuando hace falta",
      "Historial de conversaciones",
      "Automatizaciones entre tus herramientas",
      "Panel de administración",
      "6 meses de soporte incluido",
    ],
    publico:
      "Negocios que reciben muchos mensajes y quieren responder rápido, así como empresas que quieren automatizar cotizaciones, seguimientos y tareas repetitivas.",
    proyecto: {
      titulo: "FuzyChat AI",
      tipo: "Asistente de WhatsApp con IA",
      link: "/projects/fuzychat-ai",
      estado: "Producto en vivo con demo",
    },
    faqs: [
      {
        q: "¿Qué puede hacer el asistente con IA?",
        a: "Puede responder las preguntas frecuentes de tu negocio, calificar interesados, agendar citas, compartir información y pasar la conversación a una persona cuando el caso lo necesita. También automatizamos tareas entre tus herramientas.",
      },
      {
        q: "¿Mis datos se usan para entrenar modelos de IA?",
        a: "No. El asistente trabaja con la información que tú decides compartir y no usamos tus datos para entrenar modelos de terceros.",
      },
    ],
    en: {
      nombre: "AI assistant and automations",
      tagline:
        "Reply on WhatsApp 24/7, serve customers better and automate repetitive tasks.",
      descripcion:
        "We build AI assistants connected to WhatsApp and automations between your tools, so you can respond faster without hiring more support staff.",
      problema:
        "Messages pile up, you reply hours later and lose sales — and your team repeats the same tasks every day.",
      incluye: [
        "WhatsApp AI assistant answering 24/7",
        "Answers based on your own business information",
        "Handover to a human when needed",
        "Conversation history",
        "Automations between your tools",
        "Admin dashboard",
        "6 months of support included",
      ],
      publico:
        "Businesses that receive many messages and want to reply fast, as well as companies that want to automate quotes, follow-ups and repetitive tasks.",
      faqs: [
        {
          q: "What can the AI assistant do?",
          a: "It can answer your business's frequently asked questions, qualify leads, book appointments, share information and hand the conversation to a person when needed. We also automate tasks between your tools.",
        },
        {
          q: "Is my data used to train AI models?",
          a: "No. The assistant works with the information you choose to share, and we don't use your data to train third-party models.",
        },
      ],
    },
  },
  {
    slug: "apps-moviles",
    icono: "📱",
    etapa: "producto",
    tipoCotizar: "app",
    nombre: "Aplicación móvil para tus clientes",
    tagline:
      "Apps Android e iOS para que tus clientes o tu equipo trabajen desde el celular.",
    descripcion:
      "Creamos aplicaciones móviles conectadas a tu negocio, con la experiencia que tus clientes esperan y la información que tu equipo necesita.",
    problema:
      "Tus clientes o colaboradores necesitan hacer algo desde el celular y una página web no es suficiente; quieres una app propia, publicada y conectada a tu operación.",
    incluye: [
      "Aplicación para Android e iOS",
      "Diseño de la experiencia y las pantallas",
      "Conexión con tus servicios y datos",
      "Panel de administración",
      "Acompañamiento en la publicación en las tiendas",
      "6 meses de soporte incluido",
    ],
    publico:
      "Empresas y equipos que necesitan una app propia para atender clientes, gestionar pedidos, reservas o actividades desde el celular.",
    proyecto: {
      titulo: "ARISE — App de entrenamiento",
      tipo: "Aplicación móvil",
      link: "/projects/rpg",
      estado: "Publicada en Google Play",
    },
    faqs: [
      {
        q: "¿Se puede publicar en Google Play y App Store?",
        a: "Sí, si la app cumple los requisitos de cada tienda. Durante el desarrollo revisamos las verificaciones y reglas de contenido, y te acompañamos en el proceso de publicación.",
      },
      {
        q: "¿Los usuarios pueden usar la app sin la web?",
        a: "Sí. La app se conecta a tus servicios y datos para funcionar desde el celular; la web puede seguir existiendo como escaparate o panel de administración.",
      },
    ],
    en: {
      nombre: "Mobile app for your customers",
      tagline:
        "Android and iOS apps so your customers or your team can work from their phones.",
      descripcion:
        "We build mobile apps connected to your business, with the experience your customers expect and the information your team needs.",
      problema:
        "Your customers or staff need to do something from their phones and a website isn't enough; you want your own app, published and connected to your operation.",
      incluye: [
        "App for Android and iOS",
        "Experience and screen design",
        "Connection to your services and data",
        "Admin dashboard",
        "Support through app store publishing",
        "6 months of support included",
      ],
      publico:
        "Companies and teams that need their own app to serve customers or manage orders, bookings or activities from a phone.",
      faqs: [
        {
          q: "Can it be published on Google Play and the App Store?",
          a: "Yes, if the app meets each store's requirements. During development we review their verification and content rules, and we support you through the publishing process.",
        },
        {
          q: "Can users use the app without the website?",
          a: "Yes. The app connects to your services and data to work from the phone; the website can still exist as a storefront or admin dashboard.",
        },
      ],
    },
  },
];

/* ------------------------------------------------------------
 * Helpers
 * ---------------------------------------------------------- */

export function getServicio(slug: string): Servicio | null {
  return SERVICIOS.find((s) => s.slug === slug) || null;
}

/** Todos los slugs visibles (los 6 servicios). */
export const SLUGS_SERVICIO = SERVICIOS.map((s) => s.slug);

/** Contenido localizado de una solución. */
export function getContenidoServicio(
  servicio: Servicio,
  locale: Locale
): ServicioContenido {
  if (locale === "en") return servicio.en;
  return {
    nombre: servicio.nombre,
    tagline: servicio.tagline,
    descripcion: servicio.descripcion,
    problema: servicio.problema,
    incluye: servicio.incluye,
    publico: servicio.publico,
    faqs: servicio.faqs,
  };
}

export function getEtapa(id: EtapaId): Etapa {
  return ETAPAS.find((e) => e.id === id) || ETAPAS[0];
}

export function getContenidoEtapa(etapa: Etapa, locale: Locale): EtapaContenido {
  return locale === "en" ? etapa.en : etapa.es;
}

/** Imagen representativa del proyecto real relacionado (cuando existe). */
export const IMAGEN_POR_SLUG: Record<string, string> = {
  "desarrollo-web": "",
  ecommerce: "/images/minimo-studio.jpg",
  saas: "/images/flowbill.jpg",
  "software-a-medida": "/images/agenda-pro.jpg",
  "automatizacion-ia": "/images/fuzychat-ai.png",
  "apps-moviles": "/images/rpg-app.jpg",
};
