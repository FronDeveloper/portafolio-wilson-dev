"use client";

import { motion } from "framer-motion";
import ProjectCard from "./ProjectCard";

export default function Projects({ headingLevel = "h2" }) {
  const Heading = headingLevel;
  // Si la sección ya es h1 (página /projects), las tarjetas bajan a h2 para no saltar niveles.
  const cardHeading = headingLevel === "h1" ? "h2" : "h3";

  return (
    <section className="px-8 md:px-20 py-20 max-w-6xl mx-auto">
      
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
          Cada caso documenta el problema, la solución y lo que quedó funcionando
          en producción.
        </p>
      </motion.div>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        transition={{ staggerChildren: 0.2 }}
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8"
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
          status="completado"
          liveUrl="https://fuzychat.vercel.app"
          metrics={[
            { value: "24/7", label: "Atención automática" },
            { value: "~2s", label: "Respuesta de la IA" },
            { value: "$0", label: "Costo de IA (Groq)" },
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
          status="completado"
          liveUrl="https://flowbill-web.vercel.app"
          metrics={[
            { value: "100%", label: "Facturación automatizada" },
            { value: "3x", label: "Más rápido que Excel" },
            { value: "0", label: "Facturas perdidas" },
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
          status="completado"
          liveUrl="https://agenda-procol.vercel.app"
          metrics={[
            { value: "70%", label: "Menos ausencias" },
            { value: "24/7", label: "Reservas automáticas" },
            { value: "2x", label: "Más citas agendadas" },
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
          status="completado"
          liveUrl="https://vitainsight.vercel.app"
          metrics={[
            { value: "100%", label: "Visibilidad de inventario" },
            { value: "5min", label: "Para entender el negocio" },
            { value: "IA", label: "Análisis predictivo" },
          ]}
        />

        <ProjectCard
          headingLevel={cardHeading}
          title="Ecommerce de Calzado"
          description="Tienda online 100% funcional con productos reales y pasarela de pago."
          problem="El cliente necesitaba vender productos online de forma sencilla y rápida."
          solution="Desarrollamos un ecommerce con flujo de compra optimizado, diseño moderno y navegación intuitiva."
          tech="Next.js / Stripe / Tailwind"
          link="/projects/ecommerce"
          image="/images/ecommerce.jpg"
          status="completado"
          liveUrl="https://pisarteoficial.com"
          metrics={[
            { value: "50+", label: "Pedidos procesados" },
            { value: "0%", label: "Errores en checkout" },
            { value: "3.2s", label: "Tiempo de carga" },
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
          status="completado"
          liveUrl="https://minimo-studio.vercel.app"
          metrics={[
            { value: "3", label: "Pasarelas de pago" },
            { value: "100%", label: "Inventario en tiempo real" },
            { value: "<2s", label: "Carga de catálogo" },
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
          status="completado"
          liveUrl="https://fundacionfaebo.com"
          metrics={[
            { value: "1°", label: "Presencia digital" },
            { value: "100%", label: "Accesible" },
            { value: "SEO", label: "Optimizado" },
          ]}
        />

        <ProjectCard
          headingLevel={cardHeading}
          title="ARISE — App RPG Fitness"
          description="App móvil que convierte tu entrenamiento en un RPG al estilo Solo Leveling. Niveles, XP y misiones diarias."
          problem="Las apps de fitness no retienen usuarios porque no hay progresión visual ni motivación emocional para volver."
          solution="Construimos una app donde cada entreno otorga XP, sube niveles y desbloquea recompensas — como un RPG real."
          tech="Flutter · Dart · Firebase"
          link="/projects/rpg"
          image="/images/rpg-app.jpg"
          status="completado"
          liveUrl="https://play.google.com/store/apps/details?id=com.arisesystem.arise_app"
          metrics={[
            { value: "500+", label: "Descargas en Play Store" },
            { value: "49%", label: "Conversión registro" },
            { value: "ES/EN", label: "Bilingüe" },
          ]}
        />

        <ProjectCard
          headingLevel={cardHeading}
          title="Plataforma Educativa"
          description="Plataforma web multi-institución para colegios: sitio público + panel admin + portales para rector, docentes, estudiantes y padres de familia."
          problem="Los colegios pequeños no tienen presencia digital ni un sistema para comunicarse con padres, gestionar admisiones o publicar calificaciones. Todo se hace por WhatsApp y papel."
          solution="Desarrollamos una plataforma multi-tenant completa: cada colegio tiene su propia URL, colores y logo. Incluye 6 roles, circulares digitales, autorizaciones firmadas, citas padre-docente, galería y más."
          tech="PHP / MySQL / JavaScript / HTML5 / CSS3 / Multi-tenant"
          link="/projects/plataforma-educativa"
          image="/images/plataforma-educativa.jpg"
          status="completado"
          liveUrl="https://plataformaeducativa.co"
          metrics={[
            { value: "6", label: "Roles de usuario" },
            { value: "27", label: "Tablas en BD" },
            { value: "Multi", label: "Institución" },
          ]}
        />

      </motion.div>

    </section>
  );
}
