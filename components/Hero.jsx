"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { FaLinkedin, FaGithub } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { CONTACT_EMAIL } from "@/lib/pricing";
import { SERVICIOS } from "@/lib/servicios";
import Magnetic from "./MagneticButton";
import GridWorm from "./GridWorm";

/**
 * Hero sobre ancla navy: nueva dirección de posicionamiento. El titular
 * refleja la propuesta: el negocio tiene objetivos y nosotros desarrollamos
 * la tecnología para alcanzarlos.
 */
export default function Hero() {
  const heroRef = useRef(null);

  // Foco de luz que sigue al cursor sobre la rejilla navy (solo ratón).
  const handleSpotMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${(e.clientX - rect.left).toFixed(0)}px`);
    el.style.setProperty("--spot-y", `${(e.clientY - rect.top).toFixed(0)}px`);
    if (el.dataset.spot !== "on") el.dataset.spot = "on";
  };

  const handleSpotLeave = () => {
    const el = heroRef.current;
    if (el) el.dataset.spot = "off";
  };

  return (
    <section
      ref={heroRef}
      onPointerMove={handleSpotMove}
      onPointerLeave={handleSpotLeave}
      onPointerCancel={handleSpotLeave}
      className="superficie-navy relative flex flex-col md:flex-row justify-between items-center px-8 md:px-20 min-h-screen pt-16 md:pt-24 lg:pt-20 xl:pt-0 overflow-hidden text-texto-claro"
    >

      {/* Rejilla tenue, como la de las portadas */}
      <div className="rejilla-navy pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Foco de luz que sigue al cursor */}
      <div className="hero-spot pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Gusano que recorre la rejilla (se dibuja en canvas) */}
      <GridWorm />

      {/* Halos flotantes extra (muy tenues, dan profundidad) */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/3 top-1/4 h-96 w-96 rounded-full bg-[#4c9fff]/[0.07] blur-3xl" />
        <div className="absolute bottom-1/4 right-1/5 h-80 w-80 rounded-full bg-[#a78bfa]/[0.07] blur-3xl" />
      </div>

      {/* IZQUIERDA */}
      <div className="max-w-2xl z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6 text-center md:text-left"
        >
          {/* Badge de disponibilidad (vidrio sobre navy) */}
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/15 px-3 py-1 rounded-full mb-4 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-300 text-xs font-semibold">Disponible para nuevos proyectos</span>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-6xl font-bold leading-tight tracking-tight text-center md:text-left"
        >
          Tu negocio tiene objetivos. Nosotros desarrollamos la tecnología para
          alcanzarlos.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mt-6 text-texto-claro-suave text-lg text-center md:text-left"
        >
          Desarrollamos soluciones adaptadas a tus necesidades, desde una página web hasta sistemas completos para gestionar y optimizar tu operación.
        </motion.p>

        {/* Chips de servicios */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mt-8 flex flex-wrap gap-2 justify-center md:justify-start"
        >
          {SERVICIOS.map((s) => (
            <Link
              key={s.slug}
              href={`/servicios/${s.slug}`}
              className="text-xs px-3 py-1.5 rounded-full border border-white/15 bg-white/5 text-texto-claro hover:border-white/40 transition"
            >
              {s.icono} {s.nombre}
            </Link>
          ))}
        </motion.div>

        {/* KPIs */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.6 }}
          className="mt-8 flex gap-8 text-sm justify-center md:justify-start"
        >
          {[
            { value: "9", label: "Casos de estudio" },
            { value: "6", label: "Servicios con página propia" },
          ].map((k) => (
            <div key={k.label}>
              <p className="texto-gradiente text-2xl font-bold">{k.value}</p>
              <p className="text-texto-claro-suave text-xs">{k.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Botones */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-8 flex gap-4 flex-wrap justify-center md:justify-start"
        >
          <Magnetic className="inline-block">
            <Link
              href="/cotizar"
              className="boton-gradiente px-6 py-3 font-semibold rounded-xl transition hover:scale-105 transform shadow-lg shadow-[#6366f1]/25 inline-block"
            >
              Quiero desarrollar mi proyecto
            </Link>
          </Magnetic>
          <Magnetic className="inline-block">
            <Link
              href="/projects"
              className="px-6 py-3 border border-white/20 rounded-xl hover:border-white/50 hover:bg-white/5 transition hover:scale-105 transform inline-block"
            >
              Ver proyectos
            </Link>
          </Magnetic>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mt-8 text-xs text-texto-claro-suave text-center md:text-left"
        >
          {BRAND.name} · {BRAND.descriptor} · Colombia
        </motion.p>
      </div>

      {/* REDES */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="flex md:flex-col gap-6 mt-10 md:mt-0 text-2xl md:items-end z-10 text-texto-claro-suave"
      >
        <a
          href="https://www.linkedin.com/in/wilson-valencia-939069408/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Perfil de LinkedIn de Indexxel"
          className="hover:text-white transition hover:scale-110 transform"
        >
          <FaLinkedin aria-hidden="true" />
        </a>
        <a
          href="https://github.com/FronDeveloper"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Perfil de GitHub de Indexxel"
          className="hover:text-white transition hover:scale-110 transform"
        >
          <FaGithub aria-hidden="true" />
        </a>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          aria-label="Escribir un correo a Indexxel"
          className="hover:text-white transition hover:scale-110 transform"
        >
          <MdEmail aria-hidden="true" />
        </a>
      </motion.div>

    </section>
  );
}
