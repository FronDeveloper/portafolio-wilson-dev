import type { Metadata } from "next";
import Link from "next/link";
import { FaCheck } from "react-icons/fa";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Alianzas — Desarrollo tecnológico para agencias y estudios creativos",
  description:
    "Indexxel desarrolla tecnología bajo marca blanca para agencias y estudios creativos: desarrollo web, e-commerce, plataformas y aplicaciones a medida, automatización e IA, y mantenimiento.",
  alternates: { canonical: "/alianzas" },
};

const SERVICIOS_WHITELABEL = [
  "Desarrollo web bajo marca blanca",
  "E-commerce para clientes de agencias",
  "Plataformas y aplicaciones a medida",
  "Integraciones y automatizaciones",
  "Mantenimiento y soporte técnico",
];

const MODALIDADES = [
  {
    id: "por-proyecto",
    titulo: "Por proyecto",
    desc: "Cada solución se cotiza por alcance, con propuesta y aprobación previa. La relación es por entrega del proyecto.",
  },
  {
    id: "por-horas",
    titulo: "Por horas",
    desc: "Para cambios, evoluciones y mantenimiento continuo. El alcance se acuerda por escrito según las horas incluidas.",
  },
];

const PASOS = [
  "1. Hablamos de tus clientes y sus necesidades tecnológicas",
  "2. Indexxel desarrolla la solución bajo tu marca",
  "3. Tú gestionas la relación con tus clientes; Indexxel entrega el trabajo",
  "4. Mantenimiento y soporte técnico bajo tu marca",
];

const FAQS = [
  {
    q: "¿Se entrega el código a la agencia o a Indexxel?",
    a: "La agencia es la responsable de la relación con el cliente y de la entrega final. Indexxel desarrolla bajo marca blanca y entrega el trabajo; la agencia puede adaptarlo a su proceso.",
  },
  {
    q: "¿Qué pasa con la propiedad intelectual?",
    a: "El contrato de cada proyecto define la titularidad. En la propuesta de Indexxel el cliente es dueño del código al completar el pago total, salvo confidencialidad por escrito.",
  },
  {
    q: "¿Cómo se maneja la confidencialidad?",
    a: "Los proyectos se gestionan con confidencialidad acordada por escrito; no se publican los trabajos de los clientes de las agencias sin autorización.",
  },
  {
    q: "¿Qué soporte técnico se ofrece?",
    a: "El soporte post-lanzamiento depende del plan contratado: 1 mes para landings, 3 meses para e-commerce y 6 meses para SaaS y sistemas a medida. También existen planes de mantenimiento mensual.",
  },
];

export default function AlianzasPage() {
  return (
    <main className="text-tinta min-h-screen">
      <Navbar />

      <section className="px-8 md:px-20 py-20 max-w-4xl mx-auto text-center">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          Desarrollo tecnológico para agencias y estudios creativos
        </h1>
        <p className="text-tinta-suave max-w-2xl mx-auto mb-10">
          Tú gestionas la relación con tus clientes. Indexxel se encarga de
          convertir sus necesidades en soluciones tecnológicas.
        </p>

        <div className="grid md:grid-cols-3 gap-6 text-left mb-12">
          {SERVICIOS_WHITELABEL.map((s) => (
            <div key={s} className="bg-superficie border border-borde rounded-2xl p-5">
              <FaCheck className="text-acento mb-2" />
              <p className="text-sm font-semibold">{s}</p>
            </div>
          ))}
        </div>

        <h2 className="text-2xl font-semibold mb-6">Modalidades</h2>
        <div className="grid md:grid-cols-2 gap-4 mb-12">
          {MODALIDADES.map((m) => (
            <div key={m.id} className="bg-superficie border border-borde rounded-2xl p-5 text-left">
              <p className="font-semibold">{m.titulo}</p>
              <p className="text-tinta-suave text-sm mt-1 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>

        <h2 className="text-2xl font-semibold mb-6">Confidencialidad</h2>
        <p className="text-tinta-suave leading-relaxed max-w-2xl mx-auto mb-12">
          Los proyectos de las agencias se gestionan con confidencialidad
          acordada por escrito. Indexxel no publica el trabajo de los clientes
          de las agencias sin autorización.
        </p>

        <h2 className="text-2xl font-semibold mb-6">Cómo trabajamos</h2>
        <ol className="text-left max-w-xl mx-auto space-y-2 mb-12">
          {PASOS.map((p) => (
            <li key={p} className="bg-superficie border border-borde rounded-xl px-4 py-3 text-sm">
              {p}
            </li>
          ))}
        </ol>

        <h2 className="text-2xl font-semibold mb-6">Preguntas frecuentes</h2>
        <div className="space-y-3 max-w-2xl mx-auto text-left mb-12">
          {FAQS.map((f) => (
            <details key={f.q} className="bg-superficie border border-borde rounded-xl overflow-hidden">
              <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-tinta">
                {f.q}
              </summary>
              <p className="px-5 pb-5 text-tinta-suave text-sm leading-relaxed">
                {f.a}
              </p>
            </details>
          ))}
        </div>

        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/cotizar?tipo=alianza"
            className="bg-acento text-white font-semibold px-8 py-3 rounded-xl hover:bg-acento-hover transition"
          >
            Cotizar con alianzas
          </Link>
          <a
            href="https://wa.me/573236723179?text=Hola%2C%20vi%20la%20p%C3%A1gina%20de%20alianzas%20de%20Indexxel%20y%20quiero%20desarrollar%20tecnolog%C3%ADa%20para%20agencias"
            target="_blank"
            rel="noopener noreferrer"
            className="border border-borde px-8 py-3 rounded-xl font-semibold hover:border-acento hover:text-acento transition"
          >
            💬 WhatsApp
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
