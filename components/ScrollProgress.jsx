"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { useMovimientoPermitido } from "@/lib/motion";

/**
 * Barra fina de progreso de lectura en el borde inferior del navbar.
 * Se llena con un degradado de marca a medida que se recorre la página.
 * Decorativa y desactivada si el visitante pidió reduced motion.
 */
export default function ScrollProgress() {
  const reduce = !useMovimientoPermitido();
  const { scrollYProgress } = useScroll();
  const escala = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    mass: 0.3,
  });

  // No desmontar la barra según prefers-reduced-motion: el servidor no conoce
  // esa preferencia y el HTML hidratado debe coincidir. Con movimiento
  // reducido se oculta por estilo.
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: reduce ? 0 : escala }}
      className={`pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left bg-gradient-to-r from-[#4c9fff] via-[#818cf8] to-[#a78bfa] ${
        reduce ? "opacity-0" : ""
      }`}
    />
  );
}
