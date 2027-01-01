"use client";

import { useEffect } from "react";

/**
 * Error boundary de rutas (app/error.tsx).
 * Un fallo de renderizado en una sección muestra una pantalla recuperable en
 * español, en lugar de la página blanca genérica de Next.js.
 */

export default function ErrorRuta({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[Indexxel] Error en la página:", error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-fondo px-4">
      <div className="w-full max-w-md rounded-2xl border border-borde bg-superficie p-8 text-center shadow-sm">
        <p className="text-3xl" aria-hidden="true">
          ⚠️
        </p>
        <h1 className="mt-3 text-lg font-semibold text-tinta">
          Algo salió mal al cargar esta página
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-tinta-suave">
          No se pudo mostrar esta sección. Puedes intentarlo de nuevo o volver
          atrás; si el problema persiste, recarga la página completa.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-acento px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-acento-hover"
          >
            Reintentar
          </button>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="rounded-xl border border-borde px-5 py-2.5 text-sm font-semibold text-tinta transition hover:border-borde-fuerte"
          >
            Volver
          </button>
        </div>
      </div>
    </main>
  );
}
