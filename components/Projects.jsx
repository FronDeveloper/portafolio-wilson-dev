"use client";

import { motion } from "framer-motion";
import ProjectCard from "./ProjectCard";

export default function Projects({ headingLevel = "h2" }) {
  const Heading = headingLevel;
  // Si la sección ya es h1 (página /projects), las tarjetas bajan a h2 para no saltar niveles.
  const cardHeading = headingLevel === "h1" ? "h2" : "h3";

  return (
    <section className="w-full px-6 md:px-10 lg:px-16 xl:px-20 py-20 max-w-[1480px] mx-auto">

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="text-center mb-12"
      >
        <Heading className="text-3xl md:text-4xl font-bold mb-4">
          Casos de <span className="text-acento">estudio</span>
        </Heading>
        <p className="text-tinta-suave max-w-2xl mx-auto">
          Cada caso documenta el problema, la solución y las funcionalidades verificables
          que quedaron implementadas.
        </p>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        transition={{ staggerChildren: 0.2 }}
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8 items-stretch"
      >
        <ProjectCard
          headingLevel={cardHeading}
          title="FuzyChat AI"
          description="Asistente de WhatsApp con IA conectado por la API oficial de Meta: responde 24/7 con la información del negocio, deriva a humano y guarda cada conversación. Incluye demo web y panel admin."
          problem="Los negocios pierden ventas por responder el WhatsApp horas después: el cliente pregunta, nadie contesta y termina comprando en otra parte."
          solution="Construimos un bot conectado a la API oficial de WhatsApp Business (Meta Cloud API): responde en segundos con el contexto del negocio, guarda las conversaciones en Supabase y deriva a humano ante casos sensibles. La demo web permite probarlo sin instalar nada."
          tech="Next.js 15 / Meta Cloud API / Groq IA / Supabase / Prisma / Vercel"
          link="/projects/fuzychat-ai"
          image="/images/fuzychat-ai.png"
          status="Producto propio · Demo en vivo"
          liveUrl="https://fuzychat.vercel.app"
          facts={[
            "Conexión por la API oficial de WhatsApp (Meta Cloud API)",
            "Conversaciones guardadas en Supabase",
            "Deriva a humano ante casos sensibles",
          ]}
        />

        <ProjectCard
          headingLevel={cardHeading}
          title="FlowBill"
          description="Sistema completo de gestión de proyectos y facturación para agencias creativas, con portal del cliente integrado, interfaz responsive mobile-first y base PWA."
          problem="Las agencias pequeñas gestionan proyectos en Excel, facturas en Word y se comunican con clientes por WhatsApp. Todo disperso."
          solution="Desarrollamos un SaaS completo: Kanban, facturación con IVA, reportes financieros y un portal donde el cliente ve su proyecto en vivo, aprueba entregables y descarga facturas."
          tech="Next.js 14 / TypeScript / Supabase / Tailwind / Recharts"
          link="/projects/flowbill"
          image="/images/flowbill.jpg"
          status="Demo funcional"
          liveUrl="https://flowbill-web.vercel.app"
          facts={[
            "Kanban con columnas por estado de proyecto",
            "Facturación con IVA 19% automático y estados de factura",
            "Portal del cliente con login independiente",
          ]}
        />

        <ProjectCard
          headingLevel={cardHeading}
          title="AgendaPro"
          description="Sistema de agendamiento de citas para negocios locales con notificaciones automáticas."
          problem="Negocios locales necesitan gestionar citas sin sistemas complejos ni costosos."
          solution="Desarrollamos un sistema completo con calendario interactivo, portal de reservas, emails y WhatsApp automáticos."
          tech="Next.js 14 / Supabase / Resend / Twilio / Tailwind"
          link="/projects/agenda-pro"
          image="/images/agenda-pro.jpg"
          status="Demo funcional"
          liveUrl="https://agenda-procol.vercel.app"
          facts={[
            "Calendario interactivo de citas",
            "Notificaciones automáticas por email y WhatsApp",
            "Portal de reservas para los clientes",
          ]}
        />

        <ProjectCard
          headingLevel={cardHeading}
          title="InsightAI Dashboard"
          description="Dashboard de gestión con IA para tiendas de productos naturales."
          problem="Los dueños de tiendas necesitan visualizar métricas clave sin conocimientos técnicos."
          solution="Desarrollamos un dashboard intuitivo con gráficos interactivos, gestión de inventario y análisis de ventas con IA."
          tech="Next.js / Supabase / Recharts / Tailwind"
          link="/projects/insightai-dashboard"
          image="/images/insightai-dashboard.jpg"
          status="Demo funcional"
          liveUrl="https://vitainsight.vercel.app"
          facts={[
            "Gráficos interactivos de métricas",
            "Análisis de ventas con inteligencia artificial",
            "Gestión de inventario",
          ]}
        />

        <ProjectCard
          headingLevel={cardHeading}
          title="Pisarte"
          description="Tienda online con productos reales y pasarela de pago."
          problem="El cliente necesitaba vender sus productos de calzado en línea sin complicaciones técnicas."
          solution="Desarrollamos una tienda completa con Next.js, Tailwind CSS y pasarela de pago."
          tech="Next.js / Stripe / Tailwind"
          link="/projects/pisarte"
          image="/images/pisarte.jpg"
          status="Tienda publicada"
          liveUrl="https://pisarteoficial.com"
          facts={[
            "Catálogo de productos y navegación por categorías",
            "Carrito de compras con persistencia",
            "Pasarela de pago integrada",
          ]}
        />

        <ProjectCard
          headingLevel={cardHeading}
          title="Mínimo Studio"
          description="E-commerce de ropa minimalista con panel admin, pagos con Stripe + Wompi + PSE y gestión de inventario."
          problem="Necesidad de una plataforma de comercio electrónico moderna para vender ropa con diseño minimalista."
          solution="Desarrollamos un e-commerce completo con Next.js 15, Prisma y PostgreSQL, incluyendo autenticación, carrito, pasarela de pagos y panel admin."
          tech="Next.js 15 / Prisma / PostgreSQL / Stripe / Wompi / PSE / NextAuth / Tailwind"
          link="/projects/minimo-studio"
          image="/images/minimo-studio.jpg"
          status="Demo funcional"
          liveUrl="https://minimo-studio.vercel.app"
          facts={[
            "Integraciones de pago: Stripe, Wompi, PSE y Efecty",
            "Panel de administración y gestión de inventario",
            "Autenticación de usuarios",
          ]}
        />

        <ProjectCard
          headingLevel={cardHeading}
          title="Fundación FAEBO"
          description="Sitio institucional publicado para una fundación social colombiana: proyectos, galería, blog y donaciones."
          problem="La fundación no tenía presencia digital ni canal de contacto eficiente."
          solution="Creamos un sitio institucional claro, accesible y enfocado en generar confianza para donantes. Está en vivo en fundacionfaebo.com."
          tech="HTML / CSS / JS"
          link="/projects/faebo"
          image="/images/faebo.jpg"
          status="Cliente real · En producción"
          liveUrl="https://fundacionfaebo.com"
          facts={[
            "Sitio institucional con galería y canal de contacto",
            "Accesibilidad responsive",
            "En producción en fundacionfaebo.com",
          ]}
        />

        <ProjectCard
          headingLevel={cardHeading}
          title="ARISE — App RPG Fitness"
          description="App móvil que convierte el entrenamiento en un RPG al estilo Solo Leveling. Niveles, XP y misiones diarias."
          problem="Las apps de fitness no retienen usuarios porque no hay progresión visual ni motivación emocional para volver."
          solution="Construimos una app donde cada entreno otorga XP, sube niveles y desbloquea recompensas — como un RPG real."
          tech="Flutter · Dart · Firebase"
          link="/projects/rpg"
          image="/images/rpg-app.jpg"
          status="Publicada en Google Play"
          liveUrl="https://play.google.com/store/apps/details?id=com.arisesystem.arise_app"
          facts={[
            "Niveles, XP y misiones diarias",
            "Disponible en Google Play",
            "Construida con Flutter y Firebase",
          ]}
        />

        <ProjectCard
          headingLevel={cardHeading}
          title="Saberly"
          description="Plataforma web multi-institución para colegios: sitio público + panel admin + portales para rector, docentes, estudiantes y padres de familia."
          problem="Los colegios pequeños no tienen presencia digital ni un sistema para comunicarse con padres, gestionar admisiones o publicar calificaciones. Todo se hace por WhatsApp y papel."
          solution="Desarrollamos una plataforma multi-tenant completa: cada colegio tiene su propia URL, colores y logo. Incluye 6 roles, circulares digitales, autorizaciones firmadas, citas padre-docente, galería y más."
          tech="PHP / MySQL / JavaScript / HTML5 / CSS3 / Multi-tenant"
          link="/projects/saberly"
          image="/images/saberly.jpg"
          status="Producto propio · Publicado"
          liveUrl="https://saberly.co"
          facts={[
            "Plataforma multi-institución con personalización por colegio",
            "6 roles con permisos granulares",
            "Portales para docentes, padres y estudiantes",
          ]}
        />

      </motion.div>

    </section>
  );
}
