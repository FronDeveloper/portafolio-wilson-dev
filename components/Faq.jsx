/**
 * Faq — Preguntas frecuentes + FAQPage schema.org
 * ============================================================
 * Las preguntas y respuestas salen de lib/faq.ts, que a su vez toma
 * precios de lib/pricing.ts para no contradecir la sección de precios,
 * las propuestas ni a Alma.
 * Server component: cero JS, <details> nativo. Localizado ES / EN.
 */

import { FaChevronDown, FaWhatsapp } from "react-icons/fa";
import { getFaqs } from "@/lib/faq";
import { WHATSAPP_PHONE } from "@/lib/pricing";
import { TEXTOS } from "@/lib/i18n";
import { LineaAcento, Reveal, Stagger, StaggerItem } from "./Reveal";

export default function Faq({ locale = "es" }) {
  const t = TEXTOS[locale].faq;
  const faqs = getFaqs(locale);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale === "en" ? "en" : "es-CO",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    t.whatsappMensaje
  )}`;

  return (
    <section
      id="faq"
      className="mx-auto w-full max-w-[1480px] px-6 py-16 md:px-10 lg:px-16 xl:px-20"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <Reveal variant="blur" className="mb-10 text-center">
        <h2 className="mb-3 text-3xl font-semibold">
          {t.titulo}{" "}
          <span className="texto-gradiente-clara">{t.tituloAcento}</span>
        </h2>
        <p className="text-sm text-tinta-suave">{t.subtitulo}</p>
        <LineaAcento className="mx-auto mt-5" />
      </Reveal>

      <Stagger className="space-y-3" step={0.07} amount={0.05}>
        {faqs.map((f) => (
          <StaggerItem
            key={f.q}
            as="details"
            variant="up"
            duration={0.55}
            className="group overflow-hidden rounded-xl border border-borde bg-superficie transition-colors hover:border-borde-fuerte"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-tinta [&::-webkit-details-marker]:hidden md:text-base">
              <span>{f.q}</span>
              <FaChevronDown className="flex-shrink-0 rotate-0 text-xs text-acento transition-transform duration-300 group-open:rotate-180" />
            </summary>
            <p className="max-w-3xl px-5 pb-5 text-sm leading-relaxed text-tinta md:text-[15px]">
              {f.a}
            </p>
          </StaggerItem>
        ))}
      </Stagger>

      <Reveal variant="fade" delay={0.1} className="mt-8 text-center">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-tinta transition-colors hover:text-acento"
        >
          <FaWhatsapp className="text-[#25D366]" />
          {t.whatsapp}
        </a>
      </Reveal>
    </section>
  );
}
