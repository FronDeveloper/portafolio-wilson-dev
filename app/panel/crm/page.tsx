"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import CrmDashboard from "@/components/crm/CrmDashboard";
import CrmLeads from "@/components/crm/CrmLeads";
import CrmLeadDetail from "@/components/crm/CrmLeadDetail";
import CrmPipeline from "@/components/crm/CrmPipeline";
import CrmTasks from "@/components/crm/CrmTasks";
import CrmSources from "@/components/crm/CrmSources";
import type { CrmDashboard as CrmDashboardType, CrmLead, CrmTarea } from "@/lib/crm-shared";

type Vista = "dashboard" | "leads" | "pipeline" | "tareas" | "origen";

const TABS: { id: Vista; label: string }[] = [
  { id: "dashboard", label: "📊 Dashboard" },
  { id: "leads", label: "👥 Leads" },
  { id: "pipeline", label: "🔀 Pipeline" },
  { id: "tareas", label: "⏰ Seguimientos" },
  { id: "origen", label: "🎯 Origen y campañas" },
];

export default function CrmPage() {
  const [session, setSession] = useState("checking");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [dashboard, setDashboard] = useState<CrmDashboardType | null>(null);
  const [leads, setLeads] = useState<CrmLead[]>([]);
  const [tareas, setTareas] = useState<CrmTarea[]>([]);
  const [vista, setVista] = useState<Vista>("dashboard");
  const [seleccionado, setSeleccionado] = useState<number | null>(null);
  const [toast, setToast] = useState("");

  const notify = useCallback((msg: string, error = false) => {
    setToast(`${error ? "⚠️ " : "✓ "}${msg}`);
    setTimeout(() => setToast(""), 3000);
  }, []);

  const recargar = useCallback(async () => {
    const [d, l, t] = await Promise.allSettled([
      fetch("/api/panel/crm/dashboard", { cache: "no-store" }),
      fetch("/api/panel/crm/leads?archivados=1", { cache: "no-store" }),
      fetch("/api/panel/crm/tareas", { cache: "no-store" }),
    ]);
    const datos = await Promise.all(
      [d, l, t].map(async (r) =>
        r.status === "fulfilled" ? await r.value.json().catch(() => ({})) : {}
      )
    );
    setConfigured(datos.every((x) => x.configured !== false));
    if (datos[0]?.configured !== false) setDashboard(datos[0]?.dashboard || null);
    if (datos[1]?.configured !== false) setLeads(datos[1]?.leads || []);
    if (datos[2]?.configured !== false) setTareas(datos[2]?.tareas || []);
  }, []);

  useEffect(() => {
    fetch("/api/panel/login")
      .then((r) => r.json())
      .then((d) => {
        // El CRM y los leads son solo del owner: un colaborador se redirige a
        // sus proyectos con un aviso, en lugar de ver el formulario de login.
        if (d?.authed && d.rol === "colaborador") {
          window.location.replace("/panel/proyectos?aviso=sin-acceso-crm");
          return;
        }
        setSession(d?.authed ? "in" : "out");
      })
      .catch(() => setSession("out"));
  }, []);

  useEffect(() => {
    if (session === "in") recargar();
  }, [session, recargar]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || loggingIn) return;
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/panel/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "No se pudo entrar");
      setPassword("");
      setSession("in");
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Error al entrar");
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = async () => {
    await fetch("/api/panel/login", { method: "DELETE" });
    setSession("out");
    setSeleccionado(null);
  };

  const cambiarEstado = async (id: number, estado: string) => {
    try {
      const res = await fetch(`/api/panel/crm/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado }),
      });
      if (!res.ok) throw new Error("No se pudo cambiar el estado");
      await recargar();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Error", true);
    }
  };

  const completarTarea = async (id: number) => {
    try {
      const res = await fetch(`/api/panel/crm/tareas/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: "hecha" }),
      });
      if (!res.ok) throw new Error("No se pudo actualizar la tarea");
      notify("Seguimiento marcado como hecho");
      await recargar();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Error", true);
    }
  };

  if (session !== "in") {
    return (
      <div className="fixed inset-0 z-[100] overflow-y-auto bg-fondo flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-acento to-violet-500 flex items-center justify-center text-2xl mb-4">
              🧭
            </div>
            <h1 className="text-tinta text-xl font-semibold">CRM de Indexxel</h1>
            <p className="text-tinta-suave text-sm mt-1">Acceso privado</p>
          </div>
          {session === "checking" ? (
            <p className="text-center text-tinta-suave text-sm">Verificando sesión…</p>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña del panel"
                autoFocus
                aria-label="Contraseña del panel"
                className="w-full bg-fondo border border-borde rounded-xl px-4 py-3 text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento"
              />
              {loginError && <p className="text-red-700 text-xs">{loginError}</p>}
              <button
                type="submit"
                disabled={loggingIn || !password}
                className="w-full bg-acento text-white font-semibold py-3 rounded-xl disabled:opacity-40 transition"
              >
                {loggingIn ? "Entrando…" : "Entrar"}
              </button>
              <p className="text-tinta-suave text-[11px] text-center">
                Misma contraseña del panel de propuestas (PANEL_PASSWORD).
              </p>
            </form>
          )}
        </div>
      </div>
    );
  }

  const activos = leads.filter((l) => !l.archivado);
  const archivados = leads.length - activos.length;

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-fondo">
      <div className="max-w-[1500px] mx-auto px-4 py-8 sm:py-10">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <h1 className="text-tinta text-lg sm:text-xl font-semibold">
              CRM comercial <span className="text-acento">· Indexxel</span>
            </h1>
            <p className="text-tinta-suave text-xs mt-0.5">
              {configured
                ? `${activos.length} leads activos${archivados ? ` · ${archivados} archivados` : ""} · ${tareas.length} seguimientos pendientes`
                : "Base de datos sin configurar"}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Link href="/panel" className="text-tinta-suave hover:text-tinta text-xs border border-borde rounded-lg px-3 py-2">✍️ Propuestas</Link>
            <Link href="/panel/leads" className="text-tinta-suave hover:text-tinta text-xs border border-borde rounded-lg px-3 py-2">📋 Leads legacy</Link>
            <Link href="/panel/proyectos" className="text-tinta-suave hover:text-tinta text-xs border border-borde rounded-lg px-3 py-2">🗂 Proyectos</Link>
            <button onClick={logout} className="text-tinta-suave hover:text-tinta text-xs border border-borde rounded-lg px-3 py-2">Salir</button>
          </div>
        </div>

        {!configured && (
          <div className="bg-amber-500/10 border border-amber-300 rounded-xl px-4 py-3 mb-5 text-sm text-tinta">
            <strong>Sin base de datos.</strong> Configura <code className="bg-fondo px-1 rounded">DATABASE_URL</code> apuntando a Neon/Supabase y redespliega.
            Las tablas <code>crm_*</code> se crean automáticamente. Los formularios de la web siguen enviando correo mientras tanto.
          </div>
        )}

        {seleccionado !== null ? (
          <CrmLeadDetail
            id={seleccionado}
            onClose={() => setSeleccionado(null)}
            onRecargar={recargar}
            notify={notify}
          />
        ) : (
          <>
            <nav className="flex gap-2 flex-wrap mb-6 border-b border-borde pb-3">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setVista(t.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition ${
                    vista === t.id
                      ? "bg-acento text-white"
                      : "text-tinta-suave hover:text-tinta hover:bg-superficie"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>

            {vista === "dashboard" && (
              <CrmDashboard
                dashboard={dashboard}
                onAbrirLead={setSeleccionado}
                onNuevoLead={() => setVista("leads")}
                onCompletar={completarTarea}
                onIr={setVista}
              />
            )}
            {vista === "leads" && (
              <CrmLeads
                leads={leads}
                onAbrir={setSeleccionado}
                onRecargar={recargar}
                notify={notify}
              />
            )}
            {vista === "pipeline" && (
              <CrmPipeline
                leads={activos}
                onAbrir={setSeleccionado}
                onCambiar={cambiarEstado}
                notify={notify}
              />
            )}
            {vista === "tareas" && (
              <CrmTasks
                tareas={tareas}
                onAbrir={setSeleccionado}
                onCompletar={completarTarea}
              />
            )}
            {vista === "origen" && <CrmSources leads={activos} />}
          </>
        )}

        <p className="text-[11px] text-tinta-suave mt-8 border-t border-borde pt-4">
          El historial de WhatsApp es manual: se registra cada interacción y se abre la conversación en WhatsApp Business mediante un enlace. No hay sincronización automática con la API de WhatsApp.
        </p>
      </div>

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[110] bg-tinta text-white text-sm px-4 py-2 rounded-lg shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
