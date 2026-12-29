"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/**
 * /panel/activar?token=… — el colaborador crea su contraseña desde el
 * enlace que llegó a su correo (válido 72 horas, un solo uso).
 */
export default function ActivarCuentaPage() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [error, setError] = useState("");
  const [listo, setListo] = useState(false);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    document.title = "Activar acceso · Indexxel";
    const t = new URLSearchParams(window.location.search).get("token") || "";
    setToken(t);
    if (!t) {
      setError(
        "Este enlace no trae token de invitación. Abre el enlace tal como llegó a tu correo."
      );
    }
  }, []);

  const activar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    setError("");
    if (password.length < 10) {
      setError("La contraseña debe tener al menos 10 caracteres.");
      return;
    }
    if (password !== confirmar) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setEnviando(true);
    try {
      const res = await fetch("/api/panel/activar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setListo(true);
        setPassword("");
        setConfirmar("");
      } else {
        setError(data?.error || "No se pudo activar la cuenta.");
      }
    } catch {
      setError("Error de conexión. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  const inputClass =
    "w-full bg-fondo border border-borde rounded-xl px-4 py-3 text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60";

  return (
    <main className="min-h-screen bg-fondo flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-acento to-[#a08b5f] flex items-center justify-center text-2xl mb-4">
            👥
          </div>
          <h1 className="text-tinta text-xl font-semibold">Activa tu acceso</h1>
          <p className="text-tinta-suave text-sm mt-1">
            Proyecto de Indexxel · espacio de trabajo
          </p>
        </div>

        {listo ? (
          <div className="text-center space-y-4">
            <p className="text-tinta text-sm leading-relaxed">
              ✅ Cuenta activada. Ya puedes entrar con tu correo y la
              contraseña que acabas de crear.
            </p>
            <Link
              href="/panel/proyectos"
              className="inline-block bg-acento hover:bg-acento-hover text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
            >
              Ir a mis proyectos →
            </Link>
          </div>
        ) : (
          <form onSubmit={activar} className="space-y-4">
            <p className="text-tinta-suave text-xs leading-relaxed text-center">
              Crea tu contraseña para entrar al panel de proyectos. Mínimo 10
              caracteres.
            </p>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nueva contraseña"
              autoComplete="new-password"
              aria-label="Nueva contraseña"
              className={inputClass}
            />
            <input
              type="password"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              placeholder="Repite tu contraseña"
              autoComplete="new-password"
              aria-label="Repetir contraseña"
              className={inputClass}
            />
            {error && <p className="text-red-700 text-xs text-center">{error}</p>}
            <button
              type="submit"
              disabled={enviando || !token}
              className="w-full bg-acento hover:bg-acento-hover disabled:opacity-40 text-white font-semibold py-3 rounded-xl transition"
            >
              {enviando ? "Activando…" : "Crear mi contraseña"}
            </button>
            <p className="text-tinta-suave text-[11px] text-center">
              ¿El enlace venció? Pide a Wilson que te reenvíe la invitación
              desde el panel.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
