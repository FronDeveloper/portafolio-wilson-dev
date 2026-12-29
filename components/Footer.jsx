import Link from "next/link";
import Wordmark from "./Wordmark";
import GlowSurface from "./GlowSurface";
import LanguageSwitcher from "./LanguageSwitcher";
import MotionToggle from "./MotionToggle";
import { BRAND, lineaTitularidad } from "@/lib/brand";
import { CONTACT_EMAIL } from "@/lib/pricing";
import { rutaLocalizada, TEXTOS } from "@/lib/i18n";

/**
 * Footer sobre ancla navy: cierra la página con el mismo lenguaje del hero.
 * Localizado ES / EN e incluye selector de idioma.
 */
export default function Footer({ locale = "es" }) {
  const t = TEXTOS[locale].footer;
  const es = locale === "es";

  const enlaceBase = "text-texto-claro-suave hover:text-white transition";

  return (
    <footer className="superficie-navy mt-20 text-texto-claro">
      <div className="linea-gradiente" aria-hidden="true" />
      <GlowSurface
        tone="navy"
        className="px-6 md:px-10 lg:px-16 xl:px-20 py-10 overflow-hidden"
      >
        <div className="max-w-[1480px] mx-auto flex flex-col gap-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex flex-col items-center md:items-start gap-1">
              <p className="text-texto-claro">
                <Wordmark tamano={26} className="text-lg font-bold" />
              </p>
              <p className="text-xs text-texto-claro-suave">
                © {new Date().getFullYear()} {BRAND.name}. {t.derechos}
              </p>
            </div>

            <nav
              aria-label={t.enlacesLabel}
              className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm"
            >
              <Link href={rutaLocalizada(locale, "/")} className={enlaceBase}>
                {t.inicio}
              </Link>
              <Link
                href={rutaLocalizada(locale, "/servicios")}
                className={enlaceBase}
              >
                {t.soluciones}
              </Link>
              <Link
                href={rutaLocalizada(locale, "/projects")}
                className={enlaceBase}
              >
                {t.proyectos}
              </Link>
              <Link
                href={rutaLocalizada(locale, "/about")}
                className={enlaceBase}
              >
                {t.sobre}
              </Link>
              <Link
                href={rutaLocalizada(locale, "/contact")}
                className={enlaceBase}
              >
                {t.contacto}
              </Link>
              {es && (
                <>
                  <Link href="/alianzas" className={enlaceBase}>
                    {t.alianzas}
                  </Link>
                  <Link href="/cotizar" className={enlaceBase}>
                    {t.cotizar}
                  </Link>
                  <Link href="/fuzychat" className={enlaceBase}>
                    {t.fuzychat}
                  </Link>
                  <Link
                    href="/costo-tienda-online-colombia"
                    className={enlaceBase}
                  >
                    {t.guia}
                  </Link>
                  <Link href="/testimonios" className={enlaceBase}>
                    {t.testimonios}
                  </Link>
                </>
              )}
              <a
                href="https://github.com/FronDeveloper"
                target="_blank"
                rel="noopener noreferrer"
                className={enlaceBase}
              >
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/wilson-valencia-939069408/"
                target="_blank"
                rel="noopener noreferrer"
                className={enlaceBase}
              >
                LinkedIn
              </a>
              <a href={`mailto:${CONTACT_EMAIL}`} className={enlaceBase}>
                {CONTACT_EMAIL}
              </a>
            </nav>
          </div>

          <p className="border-t border-white/10 pt-4 text-center text-[11px] leading-relaxed text-texto-claro-suave/80 md:text-left">
            {lineaTitularidad(es ? "es" : "en")}
          </p>

          <div className="flex flex-wrap justify-center md:justify-between items-center gap-x-6 gap-y-3 text-xs text-texto-claro-suave/80">
            <p>{t.nota}</p>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link
                href={`${rutaLocalizada(locale, "/")}#contratacion`}
                className="hover:text-white transition"
              >
                {t.comoContratamos}
              </Link>
              <Link href="/privacidad" className="hover:text-white transition">
                {t.privacidad}
                {!es ? " (ES)" : ""}
              </Link>
              <Link
                href="/privacidad#cookies"
                className="hover:text-white transition"
              >
                {t.cookies}
              </Link>
              <Link href="/terminos" className="hover:text-white transition">
                {t.terminos}
                {!es ? " (ES)" : ""}
              </Link>
              <MotionToggle locale={locale} />
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      </GlowSurface>
    </footer>
  );
}
