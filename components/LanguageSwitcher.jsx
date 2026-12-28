"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { esRutaIngles, rutaCambioIdioma } from "@/lib/i18n";

const COOKIE = "indexxel-idioma";
const STORAGE = "indexxel-idioma";

function guardarPreferencia(locale) {
  try {
    localStorage.setItem(STORAGE, locale);
    document.cookie = `${COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    /* modo privado o cookies bloqueadas: la URL sigue mandando */
  }
}

/**
 * Selector de idioma ES / EN.
 * Cambia entre la ruta española y su equivalente inglesa (/en/...).
 * Las páginas sin versión inglesa llevan al inicio en inglés.
 */
export default function LanguageSwitcher({ className = "" }) {
  const pathname = usePathname() || "/";
  const esIngles = esRutaIngles(pathname);
  const destino = rutaCambioIdioma(pathname);

  return (
    <div
      role="group"
      aria-label={esIngles ? "Choose language" : "Elegir idioma"}
      className={`inline-flex items-center rounded-full border border-white/15 bg-white/5 p-0.5 text-[11px] font-semibold ${className}`}
    >
      <Link
        href={esIngles ? destino : pathname}
        hrefLang="es"
        lang="es"
        aria-current={!esIngles ? "page" : undefined}
        onClick={() => {
          if (esIngles) guardarPreferencia("es");
        }}
        className={`rounded-full px-2.5 py-1 transition ${
          !esIngles
            ? "bg-white text-navy-950 shadow-sm"
            : "text-texto-claro-suave hover:text-white"
        }`}
      >
        ES
      </Link>
      <Link
        href={esIngles ? pathname : destino}
        hrefLang="en"
        lang="en"
        aria-current={esIngles ? "page" : undefined}
        onClick={() => {
          if (!esIngles) guardarPreferencia("en");
        }}
        className={`rounded-full px-2.5 py-1 transition ${
          esIngles
            ? "bg-white text-navy-950 shadow-sm"
            : "text-texto-claro-suave hover:text-white"
        }`}
      >
        EN
      </Link>
    </div>
  );
}
