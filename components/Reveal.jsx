"use client";

import { motion } from "framer-motion";
import { useMovimientoPermitido } from "@/lib/motion";

/**
 * Animaciones de entrada al hacer scroll (reutilizables en server y client
 * components). Solo animan opacity, transform, clip-path y —en titulares—
 * un blur corto. La idea es que el movimiento se note en cada sección sin
 * resultar escandaloso: desplazamientos claros, un asentamiento suave y
 * escalonado entre tarjetas.
 *
 * - <Reveal>        un bloque que aparece cuando entra en pantalla.
 * - <Stagger>       contenedor que reparte la entrada de sus hijos.
 * - <StaggerItem>   cada hijo que participa del stagger.
 * - <LineaAcento>   subrayado corto que crece bajo los titulares.
 *
 * Con prefers-reduced-motion los bloques se muestran tal cual, sin
 * desplazamientos (además globals.css fuerza opacity 1 y transform none
 * sobre [data-reveal] como respaldo).
 */

export const EASE = [0.16, 1, 0.3, 1];

const VARIANTES = {
  up: { hidden: { opacity: 0, y: 56 }, visible: { opacity: 1, y: 0 } },
  down: { hidden: { opacity: 0, y: -44 }, visible: { opacity: 1, y: 0 } },
  left: { hidden: { opacity: 0, x: -64 }, visible: { opacity: 1, x: 0 } },
  right: { hidden: { opacity: 0, x: 64 }, visible: { opacity: 1, x: 0 } },
  scale: {
    hidden: { opacity: 0, scale: 0.88, y: 30 },
    visible: { opacity: 1, scale: 1, y: 0 },
  },
  // Tarjetas: suben, crecen un poco y se asientan.
  card: {
    hidden: { opacity: 0, y: 64, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1 },
  },
  blur: {
    hidden: { opacity: 0, y: 32, scale: 0.97, filter: "blur(14px)" },
    visible: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
  },
  fade: { hidden: { opacity: 0 }, visible: { opacity: 1 } },
};

const SIN_MOVIMIENTO = { hidden: { opacity: 1 }, visible: { opacity: 1 } };

const TAGS = {
  a: motion.a,
  article: motion.article,
  details: motion.details,
  div: motion.div,
  figure: motion.figure,
  h2: motion.h2,
  h3: motion.h3,
  li: motion.li,
  nav: motion.nav,
  p: motion.p,
  section: motion.section,
  span: motion.span,
  ul: motion.ul,
};

export function Reveal({
  children,
  as = "div",
  variant = "up",
  delay = 0,
  duration = 0.75,
  amount = 0.2,
  className = "",
  ...rest
}) {
  const reduce = !useMovimientoPermitido();
  const MotionTag = TAGS[as] || motion.div;

  return (
    <MotionTag
      data-reveal=""
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      variants={reduce ? SIN_MOVIMIENTO : VARIANTES[variant] || VARIANTES.up}
      transition={reduce ? { duration: 0 } : { duration, delay, ease: EASE }}
      className={className}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

export function Stagger({
  children,
  as = "div",
  step = 0.12,
  delay = 0,
  amount = 0.15,
  className = "",
  ...rest
}) {
  const reduce = !useMovimientoPermitido();
  const MotionTag = TAGS[as] || motion.div;

  return (
    <MotionTag
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      variants={{
        hidden: {},
        visible: {
          transition: reduce ? {} : { staggerChildren: step, delayChildren: delay },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

export function StaggerItem({
  children,
  as = "div",
  variant = "up",
  duration = 0.65,
  className = "",
  ...rest
}) {
  const reduce = !useMovimientoPermitido();
  const MotionTag = TAGS[as] || motion.div;

  return (
    <MotionTag
      data-reveal=""
      variants={reduce ? SIN_MOVIMIENTO : VARIANTES[variant] || VARIANTES.up}
      transition={reduce ? { duration: 0 } : { duration, ease: EASE }}
      className={className}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Subrayado de marca que crece de izquierda a derecha al entrar en pantalla.
 * Decorativo (aria-hidden). Para titulares centrados usar className="mx-auto".
 */
export function LineaAcento({
  className = "",
  delay = 0.15,
  duration = 0.85,
  oscuro = false,
}) {
  const reduce = !useMovimientoPermitido();

  return (
    <motion.span
      aria-hidden="true"
      data-reveal=""
      initial={{ scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.8 }}
      transition={
        reduce ? { duration: 0 } : { duration, delay, ease: EASE }
      }
      style={{ originX: 0 }}
      className={`block h-1 w-16 origin-left rounded-full bg-gradient-to-r ${
        oscuro
          ? "from-[#4c9fff] via-[#818cf8] to-[#a78bfa]"
          : "from-acento via-[#6366f1] to-[#a78bfa]"
      } ${className}`}
    />
  );
}
