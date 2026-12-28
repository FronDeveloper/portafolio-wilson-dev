"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaCookieBite } from "react-icons/fa";
import {
  getConsent,
  onOpenConsentSettings,
  setConsent,
} from "@/lib/analytics/consent";
import { localeDePathname, TEXTOS } from "@/lib/i18n";

/**
 * Banner de cookies: analítica apagada por defecto.
 * "Solo necesarias" mantiene el sitio funcionando sin GA4/Meta.
 * Se muestra en el idioma de la ruta actual.
 */
export function ConsentBanner() {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname() || "/";
  const t = TEXTOS[localeDePathname(pathname)].cookies;

  useEffect(() => {
    // Se muestra solo si aún no hay una decisión guardada.
    setVisible(getConsent() === null);
    return onOpenConsentSettings(() => setVisible(true));
  }, []);

  if (!visible) return null;

  const decidir = (value: "granted" | "denied") => {
    setConsent(value);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label={t.aria}
      aria-live="polite"
      className="fixed bottom-24 left-4 right-4 z-[65] sm:left-24 sm:right-24 md:bottom-6 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-full md:max-w-xl"
    >
      <div className="rounded-2xl border border-acento/40 bg-superficie p-5 shadow-2xl shadow-tinta/20">
        <div className="flex items-start gap-3">
          <FaCookieBite className="mt-0.5 shrink-0 text-xl text-acento" />
          <div className="flex-1">
            <p className="mb-1 text-sm font-semibold text-tinta">{t.titulo}</p>
            <p className="text-xs leading-relaxed text-tinta">
              {t.texto}{" "}
              <Link
                href="/privacidad#cookies"
                className="text-acento underline hover:text-acento-hover"
              >
                {t.politica}
              </Link>
            </p>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => decidir("granted")}
                className="flex-1 rounded-lg bg-acento px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-acento-hover"
              >
                {t.aceptar}
              </button>
              <button
                type="button"
                onClick={() => decidir("denied")}
                className="flex-1 rounded-lg border border-borde px-4 py-2.5 text-xs font-semibold text-tinta transition hover:border-borde-fuerte"
              >
                {t.necesarias}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
