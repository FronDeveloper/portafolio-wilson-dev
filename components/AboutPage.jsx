"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CONTACT_EMAIL, WHATSAPP_PHONE } from "@/lib/pricing";
import { rutaLocalizada, TEXTOS } from "@/lib/i18n";
import { LineaAcento } from "./Reveal";

/**
 * Sobre Indexxel — compartida por /about (ES) y /en/about (EN).
 * Habla en voz plural. La foto identifica a Wilson Valencia como
 * fundador y director de proyectos; el resto del sitio sigue en voz de equipo.
 */
export default function AboutPage({ locale = "es" }) {
  const t = TEXTOS[locale].about;
  const contacto = rutaLocalizada(locale, "/contact");

  return (
    <main className="min-h-screen text-tinta">
      <Navbar locale={locale} />

      <section className="px-6 py-16 md:px-16 md:py-24 lg:px-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid items-start gap-12 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            {/* Columna izquierda: foto + tarjeta */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <figure className="mx-auto w-fit md:mx-0">
                <div className="relative h-64 w-64 md:h-80 md:w-80">
                  <div
                    className="animar-flotar-lento pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-acento/25 via-[#6366f1]/15 to-[#a78bfa]/25 blur-2xl"
                    aria-hidden="true"
                  />
                  <div className="relative h-full w-full overflow-hidden rounded-2xl border border-acento/30 shadow-lg">
                    <Image
                      src="/profile.jpg"
                      alt={t.fotoAlt}
                      fill
                      sizes="(max-width: 768px) 256px, 320px"
                      className="object-cover"
                      priority
                    />
                  </div>
                </div>
                <figcaption className="mt-5 text-center md:text-left">
                  <p className="text-lg font-bold leading-tight text-tinta">
                    {t.fundadorNombre}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-acento">
                    {t.fundadorRol}
                  </p>
                  <p className="text-xs text-tinta-suave">{t.fundadorEmpresa}</p>
                </figcaption>
              </figure>

              <div className="rounded-xl border border-borde bg-superficie p-6">
                <h2 className="mb-4 text-lg font-semibold text-acento">
                  {t.contactoDirecto}
                </h2>
                <div className="space-y-2 text-tinta-suave">
                  <p>📍 {t.ubicacion}</p>
                  <p>💻 {t.remoto}</p>
                  <p>
                    📧{" "}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="text-acento underline hover:opacity-80"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </p>
                  <p>📱 +{WHATSAPP_PHONE}</p>
                </div>
                <Link
                  href={contacto}
                  className="mt-4 inline-block w-full rounded-xl bg-acento px-4 py-2 text-center font-semibold text-white transition hover:opacity-80"
                >
                  {t.ctaContacto}
                </Link>
              </div>
            </motion.div>

            {/* Columna derecha: relato de marca */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div>
                <h1 className="text-3xl font-bold md:text-4xl">
                  {t.h1Antes} <span className="texto-gradiente-clara">{t.h1Acento}</span>
                </h1>
                <LineaAcento className="mt-4" />
              </div>

              <div className="space-y-4 leading-relaxed text-tinta-suave">
                {t.parrafos.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                {t.stats.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-lg border border-borde bg-superficie p-3"
                  >
                    <p className="text-xl font-bold text-acento">{s.valor}</p>
                    <p className="text-sm text-tinta-suave">{s.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Cómo trabajamos */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 0.61, 0.36, 1] }}
            className="mt-20"
          >
            <h2 className="mb-2 text-center text-2xl font-semibold md:text-3xl">
              {t.comoTrabajamosTitulo}{" "}
              <span className="text-acento">{t.comoTrabajamosAcento}</span>
            </h2>
            <LineaAcento className="mx-auto mb-8" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {t.valores.map((v, index) => (
                <motion.div
                  key={v.title}
                  initial={{ opacity: 0, y: 48, scale: 0.94 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    delay: 0.1 * index,
                    duration: 0.65,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group rounded-2xl border border-borde bg-superficie p-6 transition hover:-translate-y-1 hover:border-acento hover:shadow-[var(--shadow-tarjeta)] motion-reduce:transform-none"
                >
                  <p
                    className="mb-3 text-3xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transform-none motion-reduce:transition-none"
                    aria-hidden="true"
                  >
                    {v.icon}
                  </p>
                  <h3 className="mb-2 text-base font-semibold text-tinta">
                    {v.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-tinta-suave">
                    {v.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* CTA final */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.22, 0.61, 0.36, 1] }}
            className="mt-16 text-center"
          >
            <h2 className="mb-4 text-2xl font-bold md:text-3xl">
              {t.ctaTitulo}
            </h2>
            <LineaAcento className="mx-auto mb-4" />
            <p className="mb-5 text-tinta-suave">{t.ctaTexto}</p>
            <Link
              href={contacto}
              className="inline-block rounded-xl bg-acento px-8 py-3 font-semibold text-white transition hover:opacity-80"
            >
              {t.ctaBoton}
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer locale={locale} />
    </main>
  );
}
