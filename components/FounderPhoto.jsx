"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Foto del bloque "Detrás de Indexxel": entra con un zoom suave y, al hacer
 * scroll, la imagen se desplaza dentro del marco (parallax). El marco queda
 * fijo, así que el efecto no altera el layout. Sin movimiento si el visitante
 * pidió reduced motion.
 */
export default function FounderPhoto({ src, alt }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.09, 1.02, 1.09]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.93, y: 24 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: [0.22, 0.61, 0.36, 1] }}
      className="relative mx-auto w-fit"
    >
      <div
        className="animar-flotar-lento pointer-events-none absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-acento/25 via-[#6366f1]/15 to-[#a78bfa]/25 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative h-64 w-64 overflow-hidden rounded-2xl border border-acento/30 shadow-xl shadow-acento/15 md:h-80 md:w-80 xl:h-96 xl:w-96">
        <motion.div
          style={reduce ? undefined : { y, scale }}
          className="absolute -inset-y-8 inset-x-0"
        >
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 768px) 256px, (max-width: 1280px) 320px, 384px"
            className="object-cover"
          />
        </motion.div>
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/25"
          aria-hidden="true"
        />
      </div>
    </motion.div>
  );
}
