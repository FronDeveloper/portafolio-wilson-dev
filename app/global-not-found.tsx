import type { Metadata } from "next";
import "./globals.css";
import RootShell from "@/components/RootShell";
import NotFound from "./(es)/not-found";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: false },
};

/**
 * 404 global para rutas que no pertenecen a ningún grupo de idioma.
 * Con múltiples layouts raíz ((es) y (en)) Next usa este archivo para
 * las URLs que no coinciden con ninguna ruta.
 */
export default function GlobalNotFound() {
  return (
    <RootShell lang="es">
      <NotFound />
    </RootShell>
  );
}
