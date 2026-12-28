"use client";

import { usePathname } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { trackMetaEvent } from "@/lib/analytics/meta-events";
import { WHATSAPP_PHONE } from "@/lib/pricing";
import { localeDePathname } from "@/lib/i18n";

export default function WhatsAppButton() {
  const pathname = usePathname() || "/";
  const locale = localeDePathname(pathname);
  const phone = WHATSAPP_PHONE;
  const message =
    locale === "en"
      ? "Hi, I'd like to launch or grow my business online. Can you help me?"
      : "Hola, quiero lanzar o hacer crecer mi negocio en internet. ¿Me ayudan?";

  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

  const handleClick = () => {
    trackMetaEvent("Contact", {
      content_name:
        locale === "en"
          ? "Floating WhatsApp button click (EN)"
          : "Click botón WhatsApp flotante",
      content_category: "Contact",
      status: "whatsapp_clicked",
    });
  };

  return (
    <a
      href={url}
      target="_blank"
      onClick={handleClick}
      rel="noopener noreferrer"
      aria-label={
        locale === "en" ? "Contact us on WhatsApp" : "Contactar por WhatsApp"
      }
      className="group fixed bottom-4 left-4 z-50 flex items-center justify-center rounded-full bg-green-500 p-4 text-black shadow-lg transition hover:scale-110 hover:bg-green-400 sm:bottom-6 sm:left-6"
    >
      <FaWhatsapp className="text-2xl" />
      <span className="ml-2 hidden pr-2 text-sm font-semibold md:inline">
        WhatsApp
      </span>

      <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-white/95 px-3 py-1.5 text-xs text-tinta opacity-0 transition group-hover:opacity-100 md:hidden">
        {locale === "en" ? "Let's talk?" : "¿Hablamos?"}
      </span>

      <span className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-green-500 opacity-20" />
    </a>
  );
}
