import Navbar from "@/components/Navbar";
import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "FuzyChat AI — Asistente de WhatsApp con IA (API oficial)",
  description:
    "Asistente de WhatsApp con inteligencia artificial conectado por la API oficial de Meta: responde 24/7, orienta sobre productos y precios, deriva a humano y guarda cada conversación. Construido con Meta Cloud API, Groq y Supabase. Pruébalo en la demo en vivo.",
  keywords: [
    "bot de whatsapp con ia",
    "chatbot whatsapp para negocios",
    "automatizar whatsapp pyme",
    "api oficial whatsapp business",
    "bot de ventas con inteligencia artificial",
    "agente ia whatsapp colombia",
    "chatbot atención al cliente 24/7",
  ],
  openGraph: {
    images: ["/og-indexxel.png"],
    title: "FuzyChat AI — Asistente de WhatsApp con IA 24/7",
    description:
      "Atiende tu WhatsApp con IA por la API oficial de Meta: respuestas con la información del negocio, derivación a humano y conversaciones guardadas en base de datos. Demo en vivo disponible.",
    url: "/projects/fuzychat-ai",
  },
  alternates: {
    canonical: "/projects/fuzychat-ai",
  },
};

export default function FuzyChatAIProject() {
  return (
    <main className="min-h-screen bg-[#0D1117] text-white">
      <Navbar />

      <section className="px-8 md:px-20 py-20 max-w-4xl mx-auto">
        <Link href="/projects" className="text-sm text-gray-400 hover:text-[#C2B280] transition inline-block mb-6">
          ← Volver a proyectos
        </Link>

        <h1 className="text-4xl md:text-5xl font-bold mb-6 text-[#C2B280]">
          FuzyChat AI
        </h1>

        <div className="relative w-full h-96 mb-10 rounded-xl overflow-hidden">
          <Image
            src="/images/fuzychat-ai.png"
            alt="FuzyChat AI — landing de la demo con asistente de WhatsApp e IA en vivo"
            fill
            sizes="(max-width: 768px) 100vw, 1000px"
            className="object-cover object-top"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <div>
            <h2 className="text-2xl font-semibold mb-3">Descripción</h2>
            <p className="text-gray-400">
              Asistente de WhatsApp potenciado con inteligencia artificial que atiende clientes
              24/7: responde preguntas del negocio, orienta sobre productos y precios, y deriva la
              conversación a un humano cuando el caso lo requiere. Se conecta por la API oficial de
              WhatsApp Business (Meta Cloud API) con el número de cada negocio. Incluye una demo web
              funcional donde cualquier persona puede conversar con la IA en vivo, sin instalar nada.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-3">Problema que resuelve</h2>
            <p className="text-gray-400">
              Los negocios pierden ventas todos los días por responder el WhatsApp horas después:
              el cliente pregunta, nadie contesta y termina comprando en otra parte. Contratar un
              agente para turnos nocturnos o fines de semana es costoso, y las respuestas automáticas
              tradicionales son rígidas y frustran al cliente.
            </p>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-2xl font-semibold mb-3">Solución implementada</h2>
          <p className="text-gray-400">
            Construimos un asistente que conecta WhatsApp por la API oficial de Meta (WhatsApp
            Business Platform) con un cerebro híbrido: reglas deterministas para saludos, menús y
            cortesías, e IA (Groq · GPT-OSS 120B) para todo lo demás, con el contexto del negocio
            inyectado en el prompt del sistema. Las conversaciones se guardan en Supabase (Postgres)
            para auditoría y métricas, y el cliente puede pedir atención humana en cualquier
            momento. La demo web replica la experiencia con un simulador de WhatsApp y un panel de
            administración, desplegada en Vercel.
          </p>
        </div>

        <div className="mb-10">
          <h2 className="text-2xl font-semibold mb-3">Características principales</h2>
          <div className="space-y-2 text-gray-400">
            <p>• Conexión por la API oficial de WhatsApp Business (Meta Cloud API), sin riesgo de baneo</p>
            <p>• Verificación del número ante Meta acompañada paso a paso</p>
            <p>• Respuestas de IA con la información del negocio</p>
            <p>• Cerebro híbrido: reglas deterministas + IA con contexto del negocio</p>
            <p>• Memoria de conversación: la IA recuerda el hilo completo del cliente</p>
            <p>• Derivación a humano con alerta y contexto de la conversación</p>
            <p>• Persistencia de conversaciones y mensajes en Supabase (Postgres)</p>
            <p>• Rate limiting anti-flood y validación de horario comercial</p>
            <p>• Demo web: simulador de WhatsApp + panel admin de conversaciones</p>
            <p>• Configuración por variables de entorno, lista para personalizar por cliente</p>
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-2xl font-semibold mb-3">Tecnologías utilizadas</h2>
          <div className="flex flex-wrap gap-2">
            {["Next.js 15", "Meta Cloud API", "Groq · GPT-OSS 120B", "Supabase", "Prisma", "Tailwind CSS", "shadcn/ui", "Vercel"].map(tech => (
              <span key={tech} className="bg-[#111] border border-gray-800 px-3 py-1 rounded-full text-sm text-gray-300">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-[#111] p-6 rounded-xl border border-gray-800 mb-6">
          <h3 className="text-xl font-semibold mb-2 text-[#C2B280]">📊 Resultados</h3>
          <p className="text-gray-400">
            • Asistente funcional conectado por la API oficial de WhatsApp Business, listo para producción<br />
            • Demo web con IA respondiendo en vivo — cualquier visitante puede probarla<br />
            • Costo de IA: $0 (tier gratuito de Groq), ideal para pymes<br />
            • Arquitectura validada: mismo cerebro para el bot y la demo web<br />
            • Conversaciones auditables en tiempo real desde el panel de administración
          </p>
        </div>

        <div className="flex gap-4 flex-wrap">
          <Link href="/fuzychat" className="boton-gradiente inline-block rounded-full px-5 py-2.5 font-semibold text-white transition hover:brightness-110">
            Ver la landing del producto →
          </Link>
          <a
            href="https://fuzychat.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-6 py-3 bg-[#C2B280] text-black rounded-xl font-semibold hover:opacity-80 transition"
          >
            🌐 Probar la demo en vivo →
          </a>
          <Link
            href="/cotizar"
            className="inline-block px-6 py-3 border border-gray-600 rounded-xl font-semibold hover:bg-white hover:text-black transition"
          >
            💬 Quiero un bot para mi negocio
          </Link>
        </div>
      </section>

      {/* CTA de cierre — P1 del informe: los casos terminaban sin siguiente paso */}
      <section className="border-t border-gray-800 mt-14 pt-10 pb-16 text-center">
        <h2 className="text-2xl md:text-3xl font-semibold text-white mb-3">
          ¿Quieres un sistema así para tu empresa?
        </h2>
        <p className="text-gray-400 max-w-xl mx-auto mb-7">
          Cuéntanos tu proceso y recibe una primera orientación en menos de 24 horas hábiles, sin compromiso.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <a
            href="/cotizar"
            className="inline-block px-6 py-3 bg-[#C2B280] text-black rounded-xl font-semibold hover:opacity-80 transition"
          >
            Cotizar mi proyecto →
          </a>
          <a
            href="/contact"
            className="inline-block px-6 py-3 border border-gray-600 text-gray-300 rounded-xl font-semibold hover:bg-white/10 transition"
          >
            Escríbenos directo
          </a>
        </div>
      </section>
    </main>
  );
}
