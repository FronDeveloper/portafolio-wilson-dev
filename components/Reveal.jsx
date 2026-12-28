"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Animaciones de entrada al hacer scroll (reutilizables en server y client
 * components). Solo animan opacity, transform y —en titulares— un blur corto.
 *
 * - <Reveal>      un bloque que aparece cuando entra en pantalla.
 * - <Stagger>     contenedor que reparte la entrada de sus hijos.
 * - <StaggerItem> cada hijo que participa del stagger.
 *
 * Con prefers-reduced-motion los bloques se muestran tal cual, sin
 * desplazamientos (además globals.css fuerza opacity 1 y transform none
 * sobre [data-reveal] como respaldo).
 */

export const EASE = [0.22, 0.61, 0.36, 1];

const VARIANTES = {
  up: { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0 } },
  down: { hidden: { opacity: 0, y: -22 }, visible: { opacity: 1, y: 0 } },
  left: { hidden: { opacity: 0, x: -28 }, visible: { opacity: 1, x: 0 } },
  right: { hidden: { opacity: 0, x: 28 }, visible: { opacity: 1, x: 0 } },
  scale: {
    hidden: { opacity: 0, scale: 0.94 },
    visible: { opacity: 1, scale: 1 },
  },
  blur: {
    hidden: { opacity: 0, y: 16, filter: "blur(10px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)" },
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
  duration = 0.6,
  amount = 0.2,
  className = "",
  ...rest
}) {
  const reduce = useReducedMotion();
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
  step = 0.09,
  delay = 0,
  amount = 0.15,
  className = "",
  ...rest
}) {
  const reduce = useReducedMotion();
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
  duration = 0.55,
  className = "",
  ...rest
}) {
  const reduce = useReducedMotion();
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
