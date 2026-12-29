/**
 * i18n ligero del sitio público (ES / EN).
 *
 * - El español vive en las rutas actuales (/servicios, /projects, /about...).
 * - El inglés vive bajo /en (/en/services, /en/projects, /en/about...).
 * - El contenido de servicios, etapas y proyectos vive en sus propios módulos
 *   (lib/servicios.ts y lib/proyectos-contenido.ts) con versión es/en.
 * - Aquí están los textos de interfaz compartidos (nav, hero, home, FAQ,
 *   precios, contacto, about) y los helpers de rutas.
 */

export type Locale = "es" | "en";
export const LOCALES: Locale[] = ["es", "en"];
export const DEFAULT_LOCALE: Locale = "es";

export function esIdioma(valor: string): valor is Locale {
  return valor === "es" || valor === "en";
}

export function localeDePathname(pathname: string): Locale {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "es";
}

/**
 * Ruta pública en español → ruta equivalente en el idioma pedido.
 * Las páginas que aún no tienen versión inglesa caen a /en (inicio).
 */
export function rutaLocalizada(locale: Locale, rutaEs: string): string {
  if (locale === "es") return rutaEs;
  if (rutaEs === "/") return "/en";
  if (rutaEs === "/servicios") return "/en/services";
  if (rutaEs === "/projects") return "/en/projects";
  if (rutaEs === "/about") return "/en/about";
  if (rutaEs === "/contact") return "/en/contact";
  if (rutaEs.startsWith("/servicios/")) {
    return `/en/services/${rutaEs.slice("/servicios/".length)}`;
  }
  if (rutaEs.startsWith("/projects/")) {
    return `/en/projects/${rutaEs.slice("/projects/".length)}`;
  }
  return "/en";
}

/**
 * Ruta equivalente en el otro idioma para el selector de idioma.
 * Si la página actual no tiene traducción, el inglés lleva al inicio /en
 * y el español vuelve a la home.
 */
export function rutaCambioIdioma(pathname: string): string {
  const path = pathname || "/";

  if (path === "/en") return "/";
  if (path.startsWith("/en/services")) {
    return `/servicios${path.slice("/en/services".length)}`;
  }
  if (path.startsWith("/en/projects")) {
    return `/projects${path.slice("/en/projects".length)}`;
  }
  if (path === "/en/about") return "/about";
  if (path === "/en/contact") return "/contact";
  if (path.startsWith("/en")) return "/";

  if (path === "/") return "/en";
  if (path.startsWith("/servicios")) {
    return `/en/services${path.slice("/servicios".length)}`;
  }
  if (path.startsWith("/projects")) {
    return `/en/projects${path.slice("/projects".length)}`;
  }
  if (path === "/about") return "/en/about";
  if (path === "/contact") return "/en/contact";

  // Páginas sin versión inglesa (cotizar, alianzas, legales, etc.)
  return "/en";
}

/** ¿El pathname pertenece al sitio en inglés? */
export function esRutaIngles(pathname: string): boolean {
  return pathname === "/en" || pathname.startsWith("/en/");
}

/**
 * Alternates de SEO (canonical + hreflang es / en / x-default) para metadata.
 * `canonical` indica cuál de las dos rutas es la que se está renderizando.
 */
export function alternatesIdioma(
  rutaEs: string,
  rutaEn: string,
  canonical: Locale = "es"
) {
  return {
    canonical: canonical === "en" ? rutaEn : rutaEs,
    languages: {
      es: rutaEs,
      en: rutaEn,
      "x-default": rutaEs,
    },
  };
}

const es = {
  meta: {
    skip: "Saltar al contenido",
  },
  nav: {
    navLabel: "Navegación principal",
    inicio: "Inicio",
    soluciones: "Soluciones",
    proyectos: "Proyectos",
    sobre: "Sobre Indexxel",
    contacto: "Contacto",
    cta: "Quiero empezar",
    abrirMenu: "Abrir menú",
    cerrarMenu: "Cerrar menú",
    idiomaLabel: "Elegir idioma",
    idiomaEs: "Español",
    idiomaEn: "English",
  },
  footer: {
    enlacesLabel: "Enlaces del pie de página",
    inicio: "Inicio",
    soluciones: "Soluciones",
    proyectos: "Proyectos",
    sobre: "Sobre Indexxel",
    alianzas: "Alianzas",
    cotizar: "Cotizar",
    fuzychat: "FuzyChat",
    guia: "Guía de precios",
    contacto: "Contacto",
    testimonios: "Deja tu testimonio",
    privacidad: "Política de privacidad",
    cookies: "Cookies",
    terminos: "Términos y condiciones",
    comoContratamos: "Cómo contratamos",
    derechos: "Todos los derechos reservados.",
    nota: "Precios base orientativos. La cotización final depende del alcance.",
    activarAnimaciones: "Activar animaciones",
    reducirMovimiento: "Reducir movimiento",
    idiomaLabel: "Elegir idioma",
  },
  cookies: {
    aria: "Preferencias de cookies",
    titulo: "Cookies y analítica",
    texto:
      "Usamos cookies propias para que el sitio funcione y, si nos das permiso, analítica (Google Analytics y Meta) para entender qué contenido sirve. Puedes cambiar tu elección cuando quieras.",
    politica: "Ver política",
    aceptar: "Aceptar analítica",
    necesarias: "Solo necesarias",
  },
  hero: {
    badge: "Agenda abierta para proyectos 2027",
    tituloAntes: "Lanza y haz crecer tu negocio",
    tituloAcento: "en internet este 2027.",
    subtitulo:
      "Creamos tu página web, tienda online, asistente con IA o plataforma a medida sin que tengas que saber de tecnología. Te acompañamos de la idea al lanzamiento.",
    ctaPrimario: "Quiero empezar mi lanzamiento",
    ctaSecundario: "Ver soluciones",
    whatsapp: "Hablar por WhatsApp",
    whatsappMensaje:
      "Hola, quiero lanzar o hacer crecer mi negocio en internet. ¿Me ayudan?",
    chips: [
      { label: "Página web y presencia digital", href: "/servicios#iniciar" },
      { label: "Tienda online", href: "/servicios#vender" },
      { label: "Automatización e IA", href: "/servicios#automatizar" },
      { label: "Plataforma o app", href: "/servicios#producto" },
    ],
    kpis: [
      { value: "24 h", label: "hábiles para una primera orientación" },
      { value: "1 a 6 meses", label: "de acompañamiento según tu solución" },
      { value: "100% remoto", label: "desde Colombia para cualquier país" },
    ],
    panel: {
      etiqueta: "Tu lanzamiento, paso a paso",
      titulo: "Así se ve tu negocio en internet",
      items: [
        {
          numero: "01",
          titulo: "Página web lista",
          descripcion: "Tus clientes entienden qué haces y cómo contactarte.",
          estado: "Lista",
        },
        {
          numero: "02",
          titulo: "Tienda online vendiendo",
          descripcion: "Catálogo, carrito y pagos configurados.",
          estado: "Vendiendo",
        },
        {
          numero: "03",
          titulo: "Asistente con IA atendiendo",
          descripcion: "Responde por WhatsApp 24/7 y te avisa cuando hace falta.",
          estado: "Activo",
        },
      ],
      pie: "Sin conocimientos técnicos · Nosotros nos encargamos",
    },
    linkedinAria: "LinkedIn de Indexxel",
    githubAria: "GitHub de Indexxel",
    emailAria: "Escribir un correo a Indexxel",
    marcaPie: "Indexxel · Lanzamiento digital para emprendedores y pymes · Colombia",
  },
  home: {
    etapas: {
      eyebrow: "Tu momento",
      tituloAntes: "¿En qué etapa está",
      tituloAcento: "tu negocio?",
      subtitulo:
        "No necesitas saber de tecnología ni pedir todo de una vez. Empieza por donde estás y avanza a tu ritmo.",
      cta: "Ver esta etapa",
      verTodas: "Ver todas las soluciones",
      verProducto: "Quiero crear mi plataforma o aplicación",
      idealPara: "Ideal para",
      logras: "Lo que logras",
    },
    marquee: [
      "Página web",
      "Tienda online",
      "Asistente con IA",
      "Automatización",
      "Sistema de gestión",
      "Plataforma web",
      "App móvil",
    ],
    diferenciadores: {
      tituloAntes: "¿Por qué lanzar",
      tituloAcento: "con Indexxel?",
      subtitulo:
        "Más que desarrollar una página o un sistema, te acompañamos para que tu negocio avance de verdad.",
      items: [
        {
          icon: "🧭",
          title: "No necesitas saber de tecnología",
          desc: "Nos encargamos de todo lo técnico y te explicamos cada decisión en lenguaje sencillo.",
        },
        {
          icon: "🤝",
          title: "Comunicación y seguimiento continuo",
          desc: "Contarás con un responsable de tu proyecto que te mantendrá informado sobre los avances, resolverá tus inquietudes y coordinará cada etapa del desarrollo.",
        },
        {
          icon: "📐",
          title: "Precio y alcance claros",
          desc: "Antes de empezar sabes qué recibirás, cuánto cuesta y qué no está incluido.",
        },
        {
          icon: "👀",
          title: "Ves avances reales",
          desc: "Puedes revisar versiones funcionales durante el desarrollo y ajustar a tiempo.",
        },
        {
          icon: "🛠️",
          title: "No desaparecemos al lanzar",
          desc: "Incluimos soporte de 1 a 6 meses según tu solución y puedes contratar mantenimiento mensual.",
        },
      ],
    },
    fundador: {
      eyebrow: "Detrás de Indexxel",
      tituloAntes: "Un equipo comprometido con el",
      tituloAcento: "crecimiento de tu negocio",
      parrafos: [
        "Somos un equipo de desarrollo digital con sede en Medellín, Colombia. Ayudamos a emprendedores y empresas a convertir sus ideas en soluciones digitales, fortalecer su presencia en internet y mejorar sus procesos.",
        "Combinamos estrategia, diseño y desarrollo de software para crear soluciones adaptadas a las necesidades y objetivos de cada negocio.",
        "Cada proyecto cuenta con una planificación definida, seguimiento continuo y comunicación cercana. Antes de comenzar, acordamos el alcance, los tiempos de entrega y la inversión, para que tengas claridad durante todo el proceso.",
        "Trabajamos de forma remota con clientes de Colombia y otros países, ofreciendo acompañamiento incluso después del lanzamiento.",
      ],
      firma: "Indexxel | Tecnología que impulsa tus ideas.",
      fotoAlt: "Fundador de Indexxel",
    },
    ctaFinal: {
      titulo: "¿Listo para lanzar o hacer crecer tu negocio en 2027?",
      texto:
        "Cuéntanos en qué etapa estás y qué quieres lograr. Te respondemos en menos de 24 horas hábiles con los siguientes pasos, sin compromiso y sin tecnicismos.",
      primario: "Quiero empezar mi lanzamiento",
      whatsapp: "Hablar por WhatsApp",
      whatsappMensaje:
        "Hola, quiero lanzar o hacer crecer mi negocio en internet. ¿Me ayudan?",
      emailPrefijo: "O escríbenos a",
    },
  },
  soluciones: {
    eyebrow: "Soluciones",
    tituloAntes: "Empieza por donde estás,",
    tituloAcento: "avanza a tu ritmo",
    subtitulo:
      "Organizamos nuestras soluciones según el momento de tu negocio. No necesitas pedir todo de una vez ni saber de tecnología.",
    numeroEtapa: "Etapa",
    verSolucion: "Ver esta solución",
    verComplemento: "Se complementa con",
    verTodas: "Ver todas las soluciones",
    ctaTitulo: "¿No sabes en qué etapa estás?",
    ctaTexto:
      "Cuéntanos qué tienes hoy y qué quieres lograr. Te orientamos en menos de 24 horas hábiles, sin compromiso.",
    ctaBoton: "Quiero orientación",
    proyectoRelacionado: "Solución relacionada",
    verProyecto: "Ver detalles",
  },
  servicio: {
    volver: "Volver a soluciones",
    etapa: "Etapa",
    reto: "El reto",
    incluye: "Qué incluye",
    publico: "Para quién es",
    precios: "Referencia de precios",
    precioBase: "Precio base orientativo",
    plazo: "Plazo",
    soporte: "Soporte",
    desde: "desde",
    cta: "Quiero esta solución",
    ctaNota:
      "Primera orientación en menos de 24 horas hábiles, sin compromiso.",
    proyecto: "Solución relacionada",
    verProyecto: "Ver detalles",
    faq: "Preguntas frecuentes",
    soporteUnMes: "1 mes de soporte incluido",
    soporteMeses: (n: number) => `${n} meses de soporte incluido`,
    verOtraEtapa: "Ver otras etapas",
  },
  proyectoDetalle: {
    volver: "Volver a soluciones",
    reto: "El reto",
    solucion: "Nuestra solución",
    incluye: "Qué incluye",
    verEnVivo: "Ver en vivo",
    probarDemo: "Probar demo",
    ctaTitulo: "¿Te gustaría algo así para tu negocio?",
    ctaTexto:
      "Cuéntanos qué necesitas y te decimos cómo adaptarlo a tu etapa, sin compromiso.",
    ctaBoton: "Quiero algo así",
    otros: "Sigue explorando",
    badgeCaso: "Caso de éxito",
    badgeSolucion: "Solución lista para implementar",
  },
  proceso: {
    tituloAntes: "Así",
    tituloAcento: "te acompañamos",
    subtitulo:
      "Un proceso simple y transparente para que sepas qué esperar en cada momento, sin tecnicismos.",
    pasos: [
      {
        number: "01",
        icon: "💬",
        title: "Nos cuentas tu idea",
        desc: "Una conversación por WhatsApp o videollamada es suficiente. Escuchamos qué quieres lograr y en qué etapa está tu negocio.",
        detail: "Respuesta en menos de 24 h hábiles",
      },
      {
        number: "02",
        icon: "🧭",
        title: "Te proponemos un plan claro",
        desc: "Te explicamos qué necesitas, qué no, cuánto cuesta y cuánto tarda, en lenguaje sencillo. Ajustamos la propuesta hasta que tenga sentido para ti.",
        detail: "Alcance, precio y tiempos por escrito",
      },
      {
        number: "03",
        icon: "🛠️",
        title: "Construimos contigo",
        desc: "Puedes ver avances reales durante el desarrollo y darnos tu opinión a tiempo. Tú te enfocas en tu negocio; nosotros construimos.",
        detail: "Avances visibles, sin sorpresas",
      },
      {
        number: "04",
        icon: "🚀",
        title: "Lanzamos y te acompañamos",
        desc: "Publicamos tu página, tienda o sistema y te acompañamos con soporte incluido según tu plan. Después puedes seguir mejorando con mantenimiento mensual.",
        detail: "Soporte de 1 a 6 meses + mantenimiento opcional",
      },
    ],
    cta: "Quiero empezar",
    whatsapp: "Hablar por WhatsApp",
    whatsappMensaje:
      "Hola, quiero lanzar o hacer crecer mi negocio en internet. ¿Me ayudan?",
  },
  testimonios: {
    titulo: "Lo que dicen quienes ya trabajaron con nosotros",
    descripcion: "Testimonios reales, publicados solo con autorización de su autor.",
    verProyecto: "Ver proyecto:",
    notaIdioma: "Testimonio original en español.",
    dejarTestimonio: "Dejar un testimonio",
    autorizacion: "Testimonio publicado con autorización de su autor.",
  },
  precios: {
    titulo: "Inversión",
    tituloAcento: "transparente",
    subtitulo:
      "Precios base orientativos, sin letras pequeñas. Cada proyecto se cotiza según lo que tu negocio necesita.",
    monedaLabel: "Moneda de los precios",
    recomendado: "RECOMENDADO",
    desde: "desde",
    soporte: "soporte",
    mes: "mes",
    meses: "meses",
    cta: "Solicitar cotización",
    mantenimientoTitulo: "Acompañamiento",
    mantenimientoAcento: "mensual",
    mantenimientoToggle: "Ver planes de acompañamiento mensual opcional",
    horaExtra: "Hora adicional fuera de plan",
    porMes: "/mes",
    incluyeHorasA: "Incluye",
    incluyeHorasB: "h/mes · respuesta en",
    ctaMantenimiento: "Consultar mantenimiento",
    masElegido: "MÁS ELEGIDO",
    nota: "Precios en pesos colombianos (COP) y en dólares (USD) para clientes internacionales. Los plazos, la complejidad y las integraciones pueden modificar la cotización. Emitimos factura electrónica de venta (DIAN) y los impuestos se discriminan según corresponda.",
    verContratacion: "Ver cómo contratamos: pasos, factura DIAN, contrato y documentos",
    plazos: {
      landing: "5-7 días",
      ecommerce: "3-4 semanas",
      saas: "6-8 semanas",
    },
    planes: {
      landing: {
        nombre: "Página web profesional",
        sub: "Para empezar tu presencia digital",
        incluye: [
          "Diseño adaptable a celulares",
          "Hasta 5 secciones",
          "Textos orientados a clientes",
          "Formulario de contacto y WhatsApp",
          "SEO básico",
          "Entrega en 5-7 días",
          "1 mes de soporte incluido",
        ],
      },
      ecommerce: {
        nombre: "Tienda online",
        sub: "Para vender tus productos por internet",
        incluye: [
          "Catálogo y carrito de compras",
          "Pagos en línea",
          "Panel de administración",
          "Gestión de pedidos e inventario",
          "Diseño orientado a ventas",
          "3 meses de soporte incluido",
        ],
      },
      saas: {
        nombre: "Sistema o app a medida",
        sub: "Para automatizar un negocio que ya vende",
        incluye: [
          "Desarrollo a medida",
          "Panel de administración",
          "Usuarios, roles y base de datos",
          "Integraciones y pagos",
          "Publicación incluida",
          "6 meses de soporte incluido",
        ],
      },
    },
    mantenimiento: {
      basico: {
        nombre: "Plan Básico",
        sub: "Para sitios y landings que solo necesitan estar al día",
        respuesta: "3 días hábiles",
        incluye: [
          "Actualizaciones de seguridad",
          "Copias de seguridad periódicas",
          "Monitoreo de disponibilidad",
          "1 hora de cambios de contenido al mes",
          "Reporte mensual simple",
        ],
      },
      estandar: {
        nombre: "Plan Estándar",
        sub: "El más elegido: soporte real para tu operación",
        respuesta: "2 días hábiles",
        incluye: [
          "Todo lo del plan Básico",
          "2 horas de soporte y cambios al mes",
          "Corrección de errores reportados",
          "Ajustes menores de contenido",
          "Soporte prioritario por WhatsApp",
        ],
      },
      premium: {
        nombre: "Plan Premium",
        sub: "Para tiendas y sistemas que no pueden detenerse",
        respuesta: "menos de 24 horas",
        incluye: [
          "Todo lo del plan Estándar",
          "4 horas de cambios funcionales al mes",
          "Monitoreo de pasarela de pagos y flujos críticos",
          "Respuesta en menos de 24 horas",
          "Recomendaciones de mejora mensuales",
        ],
      },
    },
  },
  faq: {
    titulo: "Preguntas",
    tituloAcento: "frecuentes",
    subtitulo:
      "Lo que suelen preguntarnos antes de empezar. Si te queda alguna duda, te la resolvemos hoy mismo.",
    whatsapp: "¿Otra duda? Escríbenos por WhatsApp y la resolvemos hoy mismo",
    whatsappMensaje: "Hola, tengo una pregunta sobre el servicio 😊",
  },
  proyectos: {
    homeTitulo: "Lo que hemos construido para",
    homeAcento: "negocios reales",
    pageTitulo: "Casos de éxito y soluciones",
    pageAcento: "listas para implementar",
    subtitulo:
      "Proyectos reales que puedes probar o adaptar a tu negocio, explicados sin tecnicismos.",
    badgeCaso: "Caso de éxito",
    badgeSolucion: "Solución lista para implementar",
    incluye: "Qué incluye",
    verDetalles: "Ver detalles",
    verCaso: "Ver caso de éxito",
    probarDemo: "Probar demo",
    verEnVivo: "Ver en vivo",
    verTodas: "Ver proyectos realizados",
    volver: "Volver a soluciones",
    problema: "El reto",
    solucion: "Nuestra solución",
    queIncluye: "Qué incluye",
    ctaTitulo: "¿Te gustaría algo así para tu negocio?",
    ctaTexto:
      "Cuéntanos qué necesitas y te decimos cómo adaptarlo a tu etapa, sin compromiso.",
    ctaBoton: "Quiero algo así",
    notaDemo: "Solución lista para probar o adaptar a tu negocio.",
    notaCaso: "Caso real publicado para un cliente.",
  },
  contacto: {
    titulo: "Cuéntanos qué quieres lanzar o hacer crecer",
    intro:
      "Estamos para ayudarte a iniciar tu presencia digital, vender online, automatizar tu negocio o crear tu propia plataforma o aplicación. Sin tecnicismos y sin compromiso.",
    respuesta: "Respuesta en menos de 24 horas hábiles.",
    formTitulo: "Cuéntanos sobre tu proyecto",
    formSub:
      "Mientras más nos cuentes, mejor te podremos orientar. No necesitas saber de tecnología.",
    honeypotLabel: "No llenes este campo",
    nombre: "Nombre completo",
    nombrePh: "Tu nombre",
    email: "Correo electrónico",
    emailPh: "tu@correo.com",
    tipo: "¿Cómo podemos ayudarte?",
    tipoPh: "Selecciona una opción...",
    etapa: "¿En qué etapa está tu negocio?",
    etapaPh: "Selecciona la etapa...",
    mensaje: "Cuéntanos un poco sobre tu idea",
    mensajePh:
      "¿Qué quieres lanzar o mejorar? ¿Qué problema quieres resolver?",
    opcional: "Añadir datos de contacto y empresa",
    opcionalNota: "(opcional)",
    opcionalDesc:
      "Nos ayudan a preparar mejor tu propuesta. Puedes dejarlos vacíos.",
    whatsapp: "WhatsApp",
    telefono: "Teléfono",
    telefonoPh: "Si es distinto al WhatsApp",
    empresa: "Empresa o negocio",
    empresaPh: "Nombre de tu empresa o emprendimiento",
    cargo: "Cargo o rol",
    cargoPh: "Fundador, gerente, marketing…",
    pais: "País",
    paisPh: "Colombia",
    ciudad: "Ciudad",
    ciudadPh: "Medellín",
    tipoNegocio: "Tipo de negocio",
    tipoNegocioPh:
      "Ej.: tienda de ropa, restaurante, clínica, empresa de servicios…",
    consentPrefix: "Acepto la",
    consentLink: "política de privacidad",
    consentSuffix:
      "y el tratamiento de mis datos para responder a esta solicitud.",
    submit: "Enviar solicitud",
    enviando: "Enviando...",
    exitoTitulo:
      "¡Solicitud enviada! Te responderemos en menos de 24 horas hábiles.",
    exitoTexto: "¿Quieres adelantar el proceso?",
    exitoWa: "Escríbenos por WhatsApp",
    errorDefault:
      "Hubo un error. Por favor intenta de nuevo o escríbenos por WhatsApp.",
    errorConexion: "Error de conexión. Intenta de nuevo.",
    errorPrefijo: "Si prefieres,",
    errorWa: "escríbenos por WhatsApp",
    llamadaTitulo: "¿Prefieres hablarlo en vivo?",
    llamadaTexto:
      "Agenda una llamada de 15 minutos: revisamos qué necesitas, si te podemos ayudar y qué sigue. Sin compromiso.",
    llamadaBoton: "Agendar llamada de 15 min",
    directo: "También puedes escribirnos directamente:",
    contratacion: {
      etiqueta: "Cómo contratamos",
      titulo: "Un proceso claro y documentos en cada etapa",
      intro:
        "Desde la primera propuesta hasta la entrega final, todo queda por escrito y a tu disposición. Así trabajamos:",
      pasos: [
        {
          titulo: "Propuesta y cotización",
          texto:
            "Te enviamos una propuesta escrita con alcance, entregables, cronograma, valor y forma de pago. Tiene una vigencia de 15 días calendario.",
        },
        {
          titulo: "Contrato de prestación de servicios",
          texto:
            "Firmamos por medios digitales un contrato que define alcance, plazos, pagos, confidencialidad, tratamiento de datos y propiedad intelectual.",
        },
        {
          titulo: "Anticipo y factura electrónica",
          texto:
            "Con el anticipo acordado iniciamos el trabajo. Cada pago se respalda con factura electrónica de venta emitida ante la DIAN.",
        },
        {
          titulo: "Avances y aprobaciones",
          texto:
            "Seguimos cada etapa en un portal privado donde ves el progreso, los entregables y el estado de tus pagos, y apruebas lo que esté listo.",
        },
        {
          titulo: "Acta de entrega",
          texto:
            "Al cerrar el proyecto firmamos un acta con los entregables y accesos. Con ella empieza el periodo de soporte y garantía incluido.",
        },
        {
          titulo: "Documentos siempre disponibles",
          texto:
            "La propuesta, el contrato, las actas y las facturas quedan organizadas en tu portal de proyecto, junto con nuestras políticas de privacidad y términos.",
        },
      ],
      sellos: [
        "Factura electrónica de venta (DIAN)",
        "Contrato y confidencialidad por escrito",
        "Propiedad intelectual a tu nombre con el pago total",
        "Documentos y avances en tu portal privado",
      ],
      legalesAntes: "Revisa también nuestra",
      privacidad: "política de privacidad",
      legalesUnion: "y nuestros",
      terminos: "términos y condiciones",
    },
    whatsappLabel: "WhatsApp",
    whatsappMensaje:
      "Hola, acabo de enviar mi solicitud desde la página de contacto de Indexxel",
    tipos: {
      web_landing: "Página web o landing page",
      ecommerce: "Tienda online / e-commerce",
      software: "Sistema de gestión a medida",
      saas: "Plataforma web / SaaS",
      app: "Aplicación web o móvil",
      chatbot_ia: "Asistente con IA / chatbot",
      automatizacion: "Automatización e integraciones",
      mantenimiento: "Mantenimiento y acompañamiento mensual",
      otro: "Todavía no lo tengo claro, necesito orientación",
    },
    etapas: {
      idea: "Tengo una idea y quiero comenzar",
      digitalizar: "Tengo un negocio, pero todavía no estoy en internet",
      redes: "Ya vendo por redes sociales y quiero dar el siguiente paso",
      mejorar: "Tengo una empresa y quiero mejorar mis procesos",
      producto: "Quiero desarrollar una aplicación o plataforma propia",
      ampliar: "Necesito ampliar una solución existente",
    },
  },
  about: {
    h1Antes: "Sobre",
    h1Acento: "Indexxel",
    parrafos: [
      "Indexxel es un equipo de desarrollo digital con base en Medellín, Colombia. Nacimos para ayudar a emprendedores, profesionales independientes y pymes a lanzar y hacer crecer su negocio en internet, sin barreras técnicas.",
      "Combinamos estrategia, diseño y desarrollo en un mismo lugar. Eso significa que no tienes que coordinar varias empresas ni aprender términos técnicos: nos cuentas qué quieres lograr y nosotros nos encargamos del resto.",
      "Trabajamos con páginas web, tiendas online, asistentes con IA, sistemas de gestión y aplicaciones móviles. Pero lo que realmente nos importa es que tu negocio tenga una presencia clara, venda más y funcione mejor.",
    ],
    fundadorNombre: "Wilson Valencia",
    fundadorRol: "Fundador y director de proyectos",
    fundadorEmpresa: "Indexxel",
    fotoAlt: "Wilson Valencia, fundador y director de proyectos de Indexxel",
    contactoDirecto: "Contacto directo",
    ubicacion: "Medellín, Colombia",
    remoto: "Equipo 100% remoto",
    ctaContacto: "Cuéntanos tu idea",
    stats: [
      { valor: "4", label: "Etapas de acompañamiento" },
      { valor: "24 h", label: "Respuesta hábil inicial" },
      { valor: "1-6", label: "Meses de soporte incluido" },
      { valor: "Global", label: "Clientes remotos" },
    ],
    comoTrabajamosTitulo: "Cómo",
    comoTrabajamosAcento: "trabajamos",
    valores: [
      {
        icon: "🧭",
        title: "Claridad antes de construir",
        desc: "Entendemos tu negocio y tu etapa antes de proponer una solución. Nada de paquetes genéricos.",
      },
      {
        icon: "💬",
        title: "Sin tecnicismos",
        desc: "Te explicamos cada decisión en lenguaje sencillo, con precios y alcances claros desde el inicio.",
      },
      {
        icon: "👀",
        title: "Avances que puedes ver",
        desc: "Revisas versiones funcionales durante el proceso, no solo al final. Así ajustamos a tiempo.",
      },
      {
        icon: "🛠️",
        title: "Acompañamiento real",
        desc: "Seguimos contigo después del lanzamiento con soporte incluido y planes de mejora mensuales.",
      },
    ],
    ctaTitulo: "¿Tienes una idea o un negocio por hacer crecer?",
    ctaTexto:
      "Conversemos sin tecnicismos. Te orientamos en menos de 24 horas hábiles.",
    ctaBoton: "Hablemos de tu proyecto",
  },
};

// El diccionario inglés debe tener exactamente la misma forma que el español.
type Diccionario = typeof es;

const en: Diccionario = {
  meta: {
    skip: "Skip to content",
  },
  nav: {
    navLabel: "Main navigation",
    inicio: "Home",
    soluciones: "Solutions",
    proyectos: "Work",
    sobre: "About Indexxel",
    contacto: "Contact",
    cta: "Get started",
    abrirMenu: "Open menu",
    cerrarMenu: "Close menu",
    idiomaLabel: "Choose language",
    idiomaEs: "Español",
    idiomaEn: "English",
  },
  footer: {
    enlacesLabel: "Footer links",
    inicio: "Home",
    soluciones: "Solutions",
    proyectos: "Work",
    sobre: "About Indexxel",
    alianzas: "Partnerships",
    cotizar: "Get a quote",
    fuzychat: "FuzyChat",
    guia: "Pricing guide",
    contacto: "Contact",
    testimonios: "Leave a testimonial",
    privacidad: "Privacy policy",
    cookies: "Cookies",
    terminos: "Terms & conditions",
    comoContratamos: "How we work together",
    derechos: "All rights reserved.",
    nota: "Indicative base prices. The final quote depends on scope.",
    activarAnimaciones: "Turn on animations",
    reducirMovimiento: "Reduce motion",
    idiomaLabel: "Choose language",
  },
  cookies: {
    aria: "Cookie preferences",
    titulo: "Cookies and analytics",
    texto:
      "We use our own cookies to make the site work and, if you allow us, analytics (Google Analytics and Meta) to understand which content helps. You can change your choice at any time.",
    politica: "View policy (ES)",
    aceptar: "Accept analytics",
    necesarias: "Only essential",
  },
  hero: {
    badge: "Now booking 2027 projects",
    tituloAntes: "Launch and grow your business",
    tituloAcento: "online in 2027.",
    subtitulo:
      "We build your website, online store, AI assistant or custom platform — no tech skills required. We guide you from idea to launch.",
    ctaPrimario: "Start my launch",
    ctaSecundario: "See solutions",
    whatsapp: "Chat on WhatsApp",
    whatsappMensaje:
      "Hi, I want to launch or grow my business online. Can you help me?",
    chips: [
      { label: "Website & digital presence", href: "/en/services#start" },
      { label: "Online store", href: "/en/services#sell" },
      { label: "Automation & AI", href: "/en/services#automate" },
      { label: "Platform or app", href: "/en/services#product" },
    ],
    kpis: [
      { value: "24 h", label: "business hours for a first assessment" },
      { value: "1–6 months", label: "of support, depending on your solution" },
      { value: "100% remote", label: "from Colombia to anywhere in the world" },
    ],
    panel: {
      etiqueta: "Your launch, step by step",
      titulo: "This is your business online",
      items: [
        {
          numero: "01",
          titulo: "Website ready",
          descripcion: "Customers understand what you do and how to reach you.",
          estado: "Ready",
        },
        {
          numero: "02",
          titulo: "Online store selling",
          descripcion: "Catalog, cart and payments set up.",
          estado: "Selling",
        },
        {
          numero: "03",
          titulo: "AI assistant answering",
          descripcion: "Replies on WhatsApp 24/7 and flags when a human is needed.",
          estado: "Active",
        },
      ],
      pie: "No tech skills needed · We handle the technical side",
    },
    linkedinAria: "Indexxel on LinkedIn",
    githubAria: "Indexxel on GitHub",
    emailAria: "Email Indexxel",
    marcaPie: "Indexxel · Digital launches for entrepreneurs and small businesses · Colombia",
  },
  home: {
    etapas: {
      eyebrow: "Your stage",
      tituloAntes: "What stage is",
      tituloAcento: "your business in?",
      subtitulo:
        "You don't need to know about technology or do everything at once. Start where you are and move at your own pace.",
      cta: "Explore this stage",
      verTodas: "See all solutions",
      verProducto: "I want to build my platform or application",
      idealPara: "Best for",
      logras: "What you get",
    },
    marquee: [
      "Website",
      "Online store",
      "AI assistant",
      "Automation",
      "Management system",
      "Web platform",
      "Mobile app",
    ],
    diferenciadores: {
      tituloAntes: "Why launch",
      tituloAcento: "with Indexxel?",
      subtitulo:
        "More than building a website or system, we support you so your business truly moves forward.",
      items: [
        {
          icon: "🧭",
          title: "No tech skills required",
          desc: "We handle everything technical and explain each decision in plain language.",
        },
        {
          icon: "🤝",
          title: "Continuous communication and follow-up",
          desc: "You'll have a project lead who keeps you informed about progress, answers your questions and coordinates every stage of the development.",
        },
        {
          icon: "📐",
          title: "Clear price and scope",
          desc: "Before we start you know what you'll get, what it costs and what is not included.",
        },
        {
          icon: "👀",
          title: "See real progress",
          desc: "You can review working versions during development and adjust in time.",
        },
        {
          icon: "🛠️",
          title: "We stay after launch",
          desc: "Support for 1 to 6 months is included depending on your solution, plus optional monthly care plans.",
        },
      ],
    },
    fundador: {
      eyebrow: "Behind Indexxel",
      tituloAntes: "A team committed to",
      tituloAcento: "growing your business",
      parrafos: [
        "We're a digital development team based in Medellín, Colombia. We help entrepreneurs and companies turn their ideas into digital solutions, strengthen their online presence and improve their processes.",
        "We combine strategy, design and software development to create solutions tailored to each business's needs and goals.",
        "Every project has a clear plan, continuous follow-up and close communication. Before we start, we agree on the scope, delivery times and investment so you have clarity throughout the process.",
        "We work remotely with clients in Colombia and other countries, offering support even after launch.",
      ],
      firma: "Indexxel | Technology that powers your ideas.",
      fotoAlt: "Founder of Indexxel",
    },
    ctaFinal: {
      titulo: "Ready to launch or grow your business in 2027?",
      texto:
        "Tell us what stage you're in and what you want to achieve. We'll reply within one business day with next steps — no obligation and no jargon.",
      primario: "Start my launch",
      whatsapp: "Chat on WhatsApp",
      whatsappMensaje:
        "Hi, I want to launch or grow my business online. Can you help me?",
      emailPrefijo: "Or email us at",
    },
  },
  soluciones: {
    eyebrow: "Solutions",
    tituloAntes: "Start where you are,",
    tituloAcento: "grow at your own pace",
    subtitulo:
      "We organise our solutions around your business stage. You don't need to order everything at once or know about technology.",
    numeroEtapa: "Stage",
    verSolucion: "Explore this solution",
    verComplemento: "Pairs well with",
    verTodas: "See all solutions",
    ctaTitulo: "Not sure which stage you're in?",
    ctaTexto:
      "Tell us what you have today and what you want to achieve. We'll steer you within one business day, no obligation.",
    ctaBoton: "Get guidance",
    proyectoRelacionado: "Related solution",
    verProyecto: "View details",
  },
  servicio: {
    volver: "Back to solutions",
    etapa: "Stage",
    reto: "The challenge",
    incluye: "What's included",
    publico: "Who it's for",
    precios: "Price reference",
    precioBase: "Indicative base price",
    plazo: "Timeline",
    soporte: "Support",
    desde: "from",
    cta: "I want this solution",
    ctaNota: "First assessment within one business day, no obligation.",
    proyecto: "Related solution",
    verProyecto: "View details",
    faq: "Frequently asked questions",
    soporteUnMes: "1 month of support included",
    soporteMeses: (n: number) => `${n} months of support included`,
    verOtraEtapa: "See other stages",
  },
  proyectoDetalle: {
    volver: "Back to solutions",
    reto: "The challenge",
    solucion: "Our solution",
    incluye: "What's included",
    verEnVivo: "Visit live site",
    probarDemo: "Try the demo",
    ctaTitulo: "Would you like something like this for your business?",
    ctaTexto:
      "Tell us what you need and we'll show you how to adapt it to your stage, no obligation.",
    ctaBoton: "I want something like this",
    otros: "Keep exploring",
    badgeCaso: "Success story",
    badgeSolucion: "Solution ready to implement",
  },
  proceso: {
    tituloAntes: "How",
    tituloAcento: "we support you",
    subtitulo:
      "A simple, transparent process so you know what to expect at every step — no jargon.",
    pasos: [
      {
        number: "01",
        icon: "💬",
        title: "Tell us your idea",
        desc: "A WhatsApp chat or a video call is enough. We listen to what you want to achieve and where your business stands today.",
        detail: "Reply within one business day",
      },
      {
        number: "02",
        icon: "🧭",
        title: "We propose a clear plan",
        desc: "We explain what you need, what you don't, what it costs and how long it takes, in plain language. We adjust the proposal until it makes sense for you.",
        detail: "Scope, price and timeline in writing",
      },
      {
        number: "03",
        icon: "🛠️",
        title: "We build with you",
        desc: "You can see real progress during development and share feedback in time. You focus on your business; we build.",
        detail: "Visible progress, no surprises",
      },
      {
        number: "04",
        icon: "🚀",
        title: "We launch and stay with you",
        desc: "We publish your website, store or system and support you with included support based on your plan. You can keep improving with a monthly care plan.",
        detail: "1 to 6 months of support + optional monthly care",
      },
    ],
    cta: "Get started",
    whatsapp: "Chat on WhatsApp",
    whatsappMensaje:
      "Hi, I want to launch or grow my business online. Can you help me?",
  },
  testimonios: {
    titulo: "What clients say about working with us",
    descripcion: "Real testimonials, published only with the author's permission.",
    verProyecto: "View project:",
    notaIdioma: "Original testimonial in Spanish.",
    dejarTestimonio: "Leave a testimonial",
    autorizacion: "Testimonial published with the author's permission.",
  },
  precios: {
    titulo: "Transparent",
    tituloAcento: "investment",
    subtitulo:
      "Indicative base prices, no fine print. Each project is quoted based on what your business needs.",
    monedaLabel: "Price currency",
    recomendado: "RECOMMENDED",
    desde: "from",
    soporte: "support",
    mes: "month",
    meses: "months",
    cta: "Request a quote",
    mantenimientoTitulo: "Monthly",
    mantenimientoAcento: "care",
    mantenimientoToggle: "See optional monthly care plans",
    horaExtra: "Extra hour outside the plan",
    porMes: "/month",
    incluyeHorasA: "Includes",
    incluyeHorasB: "h/month · response within",
    ctaMantenimiento: "Ask about care plans",
    masElegido: "MOST CHOSEN",
    nota: "Prices in Colombian pesos (COP) and US dollars (USD) for international clients. Timelines, complexity and integrations may change the quote. We issue electronic sales invoices (DIAN) and taxes are itemized as applicable.",
    verContratacion: "See how we work together: steps, DIAN invoice, contract and documents",
    plazos: {
      landing: "5–7 days",
      ecommerce: "3–4 weeks",
      saas: "6–8 weeks",
    },
    planes: {
      landing: {
        nombre: "Professional website",
        sub: "To start your digital presence",
        incluye: [
          "Mobile-friendly design",
          "Up to 5 sections",
          "Customer-focused copy",
          "Contact form and WhatsApp",
          "Basic SEO",
          "Delivered in 5–7 days",
          "1 month of support included",
        ],
      },
      ecommerce: {
        nombre: "Online store",
        sub: "To sell your products online",
        incluye: [
          "Catalog and shopping cart",
          "Online payments",
          "Admin dashboard",
          "Order and inventory management",
          "Sales-focused design",
          "3 months of support included",
        ],
      },
      saas: {
        nombre: "Custom system or app",
        sub: "To automate a business that already sells",
        incluye: [
          "Custom development",
          "Admin dashboard",
          "Users, roles and database",
          "Integrations and payments",
          "Deployment included",
          "6 months of support included",
        ],
      },
    },
    mantenimiento: {
      basico: {
        nombre: "Basic care",
        sub: "For websites and landings that just need to stay up to date",
        respuesta: "3 business days",
        incluye: [
          "Security updates",
          "Regular backups",
          "Availability monitoring",
          "1 hour of content changes per month",
          "Simple monthly report",
        ],
      },
      estandar: {
        nombre: "Standard care",
        sub: "The most chosen: real support for your operation",
        respuesta: "2 business days",
        incluye: [
          "Everything in Basic care",
          "2 hours of support and changes per month",
          "Fixes for reported issues",
          "Minor content adjustments",
          "Priority WhatsApp support",
        ],
      },
      premium: {
        nombre: "Premium care",
        sub: "For stores and systems that cannot stop",
        respuesta: "under 24 hours",
        incluye: [
          "Everything in Standard care",
          "4 hours of functional changes per month",
          "Payment gateway and critical flow monitoring",
          "Response in under 24 hours",
          "Monthly improvement recommendations",
        ],
      },
    },
  },
  faq: {
    titulo: "Frequently asked",
    tituloAcento: "questions",
    subtitulo:
      "What clients usually ask before starting. If you still have a question, we'll answer it today.",
    whatsapp: "Still have a question? Message us on WhatsApp and we'll answer today",
    whatsappMensaje: "Hi, I have a question about your services 😊",
  },
  proyectos: {
    homeTitulo: "What we've built for",
    homeAcento: "real businesses",
    pageTitulo: "Success stories and solutions",
    pageAcento: "ready to launch",
    subtitulo:
      "Real projects you can try or adapt to your business — explained without jargon.",
    badgeCaso: "Success story",
    badgeSolucion: "Solution ready to implement",
    incluye: "What's included",
    verDetalles: "View details",
    verCaso: "View case study",
    probarDemo: "Try the demo",
    verEnVivo: "Visit live site",
    verTodas: "See all projects",
    volver: "Back to solutions",
    problema: "The challenge",
    solucion: "Our solution",
    queIncluye: "What's included",
    ctaTitulo: "Would you like something like this for your business?",
    ctaTexto:
      "Tell us what you need and we'll show you how to adapt it to your stage — no obligation.",
    ctaBoton: "I want something like this",
    notaDemo: "A solution ready to try or adapt to your business.",
    notaCaso: "A real project published for a client.",
  },
  contacto: {
    titulo: "Tell us what you want to launch or grow",
    intro:
      "We're here to help you start your digital presence, sell online, automate your business or build your own platform or app. No jargon, no obligation.",
    respuesta: "We reply within one business day.",
    formTitulo: "Tell us about your project",
    formSub:
      "The more you share, the better we can guide you. No tech knowledge needed.",
    honeypotLabel: "Do not fill this field",
    nombre: "Full name",
    nombrePh: "Your name",
    email: "Email address",
    emailPh: "you@email.com",
    tipo: "How can we help you?",
    tipoPh: "Choose an option...",
    etapa: "What stage is your business in?",
    etapaPh: "Choose your stage...",
    mensaje: "Tell us a bit about your idea",
    mensajePh: "What do you want to launch or improve? What problem do you want to solve?",
    opcional: "Add contact and company details",
    opcionalNota: "(optional)",
    opcionalDesc:
      "They help us prepare a better proposal. You can leave them blank.",
    whatsapp: "WhatsApp",
    telefono: "Phone",
    telefonoPh: "If different from WhatsApp",
    empresa: "Company or business",
    empresaPh: "Your company or venture name",
    cargo: "Role or title",
    cargoPh: "Founder, manager, marketing…",
    pais: "Country",
    paisPh: "Colombia",
    ciudad: "City",
    ciudadPh: "Medellín",
    tipoNegocio: "Type of business",
    tipoNegocioPh:
      "E.g. clothing store, restaurant, clinic, services company…",
    consentPrefix: "I accept the",
    consentLink: "privacy policy",
    consentSuffix:
      "and the processing of my data to respond to this request.",
    submit: "Send request",
    enviando: "Sending...",
    exitoTitulo:
      "Request sent! We'll get back to you within one business day.",
    exitoTexto: "Want to speed things up?",
    exitoWa: "Message us on WhatsApp",
    errorDefault:
      "Something went wrong. Please try again or message us on WhatsApp.",
    errorConexion: "Connection error. Please try again.",
    errorPrefijo: "If you prefer,",
    errorWa: "message us on WhatsApp",
    llamadaTitulo: "Rather talk it through live?",
    llamadaTexto:
      "Book a 15-minute call: we'll review what you need, whether we can help and what comes next. No obligation.",
    llamadaBoton: "Book a 15-min call",
    directo: "You can also reach us directly:",
    contratacion: {
      etiqueta: "How we work together",
      titulo: "A clear process, with documents at every stage",
      intro:
        "From the first proposal to final delivery, everything is in writing and available to you. Here is how we work:",
      pasos: [
        {
          titulo: "Proposal and quote",
          texto:
            "We send you a written proposal with scope, deliverables, timeline, price and payment terms. It is valid for 15 calendar days.",
        },
        {
          titulo: "Service agreement",
          texto:
            "We sign a contract digitally that covers scope, deadlines, payments, confidentiality, data processing and intellectual property.",
        },
        {
          titulo: "Deposit and electronic invoice",
          texto:
            "Work starts once the agreed deposit is paid. Every payment is backed by an electronic sales invoice issued with the DIAN.",
        },
        {
          titulo: "Progress and approvals",
          texto:
            "You follow each stage in a private portal where you see progress, deliverables and payment status, and approve what is ready.",
        },
        {
          titulo: "Handover certificate",
          texto:
            "When the project closes, we sign a handover certificate listing deliverables and access details. Your support and warranty period starts then.",
        },
        {
          titulo: "Documents always available",
          texto:
            "The proposal, contract, certificates and invoices stay organized in your project portal, together with our privacy policy and terms.",
        },
      ],
      sellos: [
        "Electronic sales invoice (DIAN)",
        "Written contract and confidentiality",
        "Intellectual property yours upon full payment",
        "Documents and progress in your private portal",
      ],
      legalesAntes: "You can also read our",
      privacidad: "privacy policy",
      legalesUnion: "and our",
      terminos: "terms & conditions",
    },
    whatsappLabel: "WhatsApp",
    whatsappMensaje:
      "Hi, I just sent my request from the Indexxel contact page",
    tipos: {
      web_landing: "Website or landing page",
      ecommerce: "Online store / e-commerce",
      software: "Custom management system",
      saas: "Web platform / SaaS",
      app: "Web or mobile app",
      chatbot_ia: "AI assistant / chatbot",
      automatizacion: "Automation & integrations",
      mantenimiento: "Monthly care and maintenance",
      otro: "I'm not sure yet — I need guidance",
    },
    etapas: {
      idea: "I have an idea and want to get started",
      digitalizar: "I have a business, but I'm not online yet",
      redes: "I already sell on social media and want to take the next step",
      mejorar: "I have a company and want to improve my processes",
      producto: "I want to build my own app or platform",
      ampliar: "I need to expand an existing solution",
    },
  },
  about: {
    h1Antes: "About",
    h1Acento: "Indexxel",
    parrafos: [
      "Indexxel is a digital development team based in Medellín, Colombia. We were born to help entrepreneurs, independent professionals and small businesses launch and grow online — without technical barriers.",
      "We combine strategy, design and development under one roof. That means you don't have to coordinate several vendors or learn technical terms: tell us what you want to achieve and we take care of the rest.",
      "We work with websites, online stores, AI assistants, management systems and mobile apps. But what really matters to us is that your business has a clear presence, sells more and runs better.",
    ],
    fundadorNombre: "Wilson Valencia",
    fundadorRol: "Founder and project director",
    fundadorEmpresa: "Indexxel",
    fotoAlt: "Wilson Valencia, founder and project director at Indexxel",
    contactoDirecto: "Direct contact",
    ubicacion: "Medellín, Colombia",
    remoto: "100% remote team",
    ctaContacto: "Tell us your idea",
    stats: [
      { valor: "4", label: "Stages of support" },
      { valor: "24 h", label: "First business-day reply" },
      { valor: "1-6", label: "Months of support included" },
      { valor: "Global", label: "Remote clients" },
    ],
    comoTrabajamosTitulo: "How we",
    comoTrabajamosAcento: "work",
    valores: [
      {
        icon: "🧭",
        title: "Clarity before building",
        desc: "We understand your business and stage before proposing a solution. No generic packages.",
      },
      {
        icon: "💬",
        title: "No jargon",
        desc: "We explain each decision in plain language, with clear prices and scope from the start.",
      },
      {
        icon: "👀",
        title: "Progress you can see",
        desc: "You review working versions during the process, not only at the end. That lets us adjust in time.",
      },
      {
        icon: "🛠️",
        title: "Real support",
        desc: "We stay with you after launch with included support and monthly improvement plans.",
      },
    ],
    ctaTitulo: "Have an idea or a business you want to grow?",
    ctaTexto:
      "Let's talk in plain language. We'll guide you within one business day.",
    ctaBoton: "Let's talk about your project",
  },
};

export const TEXTOS: Record<Locale, Diccionario> = { es, en };
export type Textos = Diccionario;
