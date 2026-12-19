"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const STEPS = [
  {
    number: "01",
    icon: "🎯",
    title: "Analizamos tu negocio",
    desc: "Antes de escribir una línea de código necesitamos entender tu negocio. Una llamada o conversación por WhatsApp es suficiente para mapear qué necesitas y qué resultado esperas.",
    detail: "Sin formularios largos ni reuniones interminables.",
  },
  {
    number: "02",
    icon: "💡",
    title: "Proponemos la solución",
    desc: "Te presentamos una propuesta clara con alcance, tecnología, tiempo estimado y precio. Sin letra pequeña. Si algo no cuadra lo ajustamos antes de empezar.",
    detail: "Primera orientación sin compromiso en menos de 24 h hábiles.",
  },
  {
    number: "03",
    icon: "⚙️",
    title: "Construimos con visibilidad",
    desc: "Trabajamos en entregas parciales para que puedas ver el avance desde el principio, dar feedback y ajustar sin esperar al final. Nada de sorpresas.",
    detail: "Actualizaciones regulares y demo en vivo.",
  },
  {
    number: "04",
    icon: "🚀",
    title: "Entregamos y acompañamos",
    desc: "Publicamos tu proyecto y te acompañamos durante el periodo de soporte incluido en tu plan: 1 mes para landings, 3 meses para e-commerce y 6 meses para SaaS y sistemas a medida. Después, puedes contratar mantenimiento mensual para seguir mejorando tu solución.",
    detail: "Soporte de 1 a 6 meses + mantenimiento opcional.",
  },
];

export default function HowIWork() {
  const [active, setActive] = useState(null);

  return (
    <section className="w-full px-6 md:px-10 lg:px-16 xl:px-20 py-20 max-w-[1480px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center mb-14"
      >
        <h2 className="text-3xl md:text-4xl font-bold mb-3">
          ¿Cómo{" "}
          <span className="bg-gradient-to-r from-acento to-acento bg-clip-text text-transparent">
            trabajamos?
          </span>
        </h2>
        <p className="text-tinta-suave max-w-2xl mx-auto text-sm md:text-base">
          Un proceso simple y transparente para que sepas exactamente qué esperar en cada etapa.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8 lg:gap-10 relative">
        {/* Línea conectora desktop: se llena hasta el paso activo */}
        <div
          className="hidden xl:block pointer-events-none absolute top-10 left-[12%] right-[12%] h-px bg-gradient-to-r from-acento/20 via-acento/30 to-acento/20"
          aria-hidden="true"
        >
          <div
            className="h-px bg-acento transition-[width] duration-500 ease-out motion-reduce:transition-none"
            style={{
              width:
                active === null
                  ? "0%"
                  : `${((active + 0.5) / STEPS.length) * 100}%`,
            }}
          />
        </div>

        {STEPS.map((step, i) => (
          <motion.div
            key={step.number}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15, duration: 0.5 }}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setActive(i);
            }}
            onPointerLeave={() => setActive(null)}
            className="h-full flex flex-col items-center text-center group"
          >
            {/* Círculo */}
            <div
              className={`w-20 h-20 rounded-full border-2 flex flex-col items-center justify-center mb-5 z-10 relative transition-all duration-300 motion-reduce:transition-none ${
                active === i
                  ? "bg-acento/10 border-acento shadow-[0_0_26px_rgba(29,78,216,0.28)] scale-105"
                  : "bg-fondo border-borde"
              }`}
            >
              <span
                className={`text-2xl transition-transform duration-300 motion-reduce:transition-none ${
                  active === i ? "scale-110" : ""
                }`}
              >
                {step.icon}
              </span>
              <span className="text-[9px] font-bold text-acento tracking-widest mt-0.5">
                {step.number}
              </span>
            </div>

            <h3
              className={`font-bold mb-2 text-base leading-tight transition-colors duration-300 ${
                active === i ? "text-acento" : "text-tinta"
              }`}
            >
              {step.title}
            </h3>
            <p className="text-tinta-suave text-sm leading-relaxed mb-4">
              {step.desc}
            </p>
            <span className="mt-auto text-xs text-acento font-semibold bg-acento/10 border border-acento/20 px-3 py-1.5 rounded-full leading-snug">
              {step.detail}
            </span>
          </motion.div>
        ))}
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.6 }}
        className="text-center mt-14"
      >
        <div className="flex gap-4 justify-center flex-wrap">
          <a
            href="/cotizar"
            className="px-6 py-3 bg-gradient-to-r from-acento-hover to-acento-hover text-white rounded-xl font-semibold hover:opacity-90 transition shadow-lg shadow-acento/20"
          >
            Iniciar un proyecto →
          </a>
          <a
            href="https://wa.me/573236723179?text=Hola%2C%20vi%20el%20portafolio%20de%20Indexxel%20y%20me%20interesa%20hablar%20sobre%20un%20proyecto"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 border border-borde rounded-xl font-semibold hover:border-acento hover:text-acento transition"
          >
            💬 WhatsApp
          </a>
        </div>
      </motion.div>
    </section>
  );
}