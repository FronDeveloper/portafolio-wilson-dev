"use client";

import { usePathname } from "next/navigation";
import { localeDePathname, TEXTOS } from "@/lib/i18n";

/** Enlace de salto al contenido, con el idioma de la ruta actual. */
export default function SaltarContenido() {
  const pathname = usePathname() || "/";
  const locale = localeDePathname(pathname);

  return (
    <a
      href="#contenido"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-acento focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:font-semibold"
    >
      {TEXTOS[locale].meta.skip}
    </a>
  );
}
