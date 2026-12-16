"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Botón de aprobación de una etapa dentro del portal del cliente.
 * Solo aparece en etapas completadas y sin aprobar. Al confirmar,
 * se registra el nombre y la fecha en la base y se avisa a Indexxel.
 */
export default function AprobarHito({ token, hitoId, titulo }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [listo, setListo] = useState(false);

  async function aprobar(e) {
    e.preventDefault();
    setError("");
    if (nombre.trim().length < 2) {
      setError("Escribe tu nombre para dejar constancia.");
      return;
    }
    setEnviando(true);
    try {
      const res = await fetch("/api/proyecto/aprobar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, hitoId: Number(hitoId), nombre }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || "No se pudo registrar la aprobación.");
        return;
      }
      setListo(true);
      router.refresh();
    } catch {
      setError("Error de conexión. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  if (listo) {
    return (
      <p className="text-emerald-700 text-xs mt-2" role="status">
        ✅ Etapa aprobada. Gracias, quedó registrada con la fecha de hoy.
      </p>
    );
  }

  if (!abierto) {
    return (
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-expanded={false}
        className="mt-2 text-xs font-semibold text-acento border border-acento/40 hover:bg-acento/10 rounded-lg px-3 py-1.5 transition"
      >
        Aprobar esta etapa
      </button>
    );
  }

  return (
    <form onSubmit={aprobar} className="mt-2" aria-label={`Aprobar la etapa ${titulo}`}>
      <p className="text-tinta-suave text-[11px] mb-2 leading-relaxed">
        Si la etapa está como esperabas, deja tu nombre. La aprobación queda
        registrada con la fecha y podemos continuar.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={`aprobar-${hitoId}`} className="sr-only">
          Tu nombre
        </label>
        <input
          id={`aprobar-${hitoId}`}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          maxLength={80}
          autoComplete="name"
          placeholder="Tu nombre"
          className="bg-fondo border border-borde rounded-lg px-3 py-1.5 text-xs text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
        />
        <button
          type="submit"
          disabled={enviando}
          className="text-xs font-semibold text-white bg-acento hover:bg-acento-hover disabled:opacity-60 rounded-lg px-3 py-1.5 transition"
        >
          {enviando ? "Guardando…" : "Confirmar aprobación"}
        </button>
        <button
          type="button"
          onClick={() => {
            setAbierto(false);
            setError("");
          }}
          className="text-xs text-tinta-suave hover:text-tinta px-1"
        >
          Cancelar
        </button>
      </div>
      {error ? (
        <p className="text-red-700 text-[11px] mt-1.5" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
