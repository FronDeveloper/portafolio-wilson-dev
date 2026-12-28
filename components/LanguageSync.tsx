"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { localeDePathname } from "@/lib/i18n";

/**
 * Mantiene sincronizado <html lang> con la URL (/en/... → "en") y guarda
 * la preferencia de idioma para futuras visitas.
 */
export default function LanguageSync() {
  const pathname = usePathname() || "/";

  useEffect(() => {
    const locale = localeDePathname(pathname);
    document.documentElement.lang = locale;
    try {
      localStorage.setItem("indexxel-idioma", locale);
      document.cookie = `indexxel-idioma=${locale}; path=/; max-age=31536000; samesite=lax`;
    } catch {
      /* modo privado o cookies bloqueadas */
    }
  }, [pathname]);

  return null;
}
