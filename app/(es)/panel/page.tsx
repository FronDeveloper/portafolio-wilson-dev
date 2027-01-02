"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  CONTACT_EMAIL,
  SITE_HOST,
  SITE_URL,
  PROYECTO_LABELS,
  TIPOS_PROYECTO,
} from "@/lib/pricing";
import Wordmark from "@/components/Wordmark";

/**
 * Panel privado de propuestas — Fase 2.
 *
 * Flujo: lead llega por email (chat de Alma o /cotizar) → Wilson entra a
 * /panel → pega los datos → Groq redacta un borrador → Wilson lo EDITA y
 * lo aprueba → lo entrega ÉL MISMO (copia el texto o descarga un HTML
 * elegante para imprimir a PDF y adjuntar). NADA se envía automáticamente.
 *
 * El historial de propuestas vive en ESTE navegador (localStorage):
 * "alma_propuestas_v1", máximo 20, sin servidores ni bases de datos.
 */

const HISTORY_KEY = "alma_propuestas_v1";
const WHATSAPP = "573236723179";

// Tipos visibles (8) + claves legacy (dashboard, mantenimiento, otro).
const TIPOS = [
  ...TIPOS_PROYECTO,
  "dashboard",
  "mantenimiento",
  "otro",
].map((id) => ({ id, label: PROYECTO_LABELS[id] }));

type HistoryItem = {
  id: number;
  date: string;
  clientName: string;
  projectType: string;
  text: string;
};

// ── Conversión de Markdown (salida de la IA) ────────────────────────────────

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inline(s: string): string {
  return s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

/** Markdown simple → HTML con la marca de Indexxel (tema claro, apto para PDF). */
function mdToHtmlBody(md: string): string {
  const lines = escapeHtml(md).split(/\r?\n/);
  const out: string[] = [];
  let inList = false;
  for (const raw of lines) {
    const line = raw.trim();
    const isLi = /^[-*]\s+/.test(line);
    if (isLi && !inList) {
      out.push('<ul style="margin:8px 0 14px 20px; padding:0;">');
      inList = true;
    }
    if (!isLi && inList) {
      out.push("</ul>");
      inList = false;
    }
    if (!line) continue;
    if (line.startsWith("### ")) {
      out.push(
        `<h3 style="color:#0F294E; font-size:15px; margin:18px 0 6px;">${inline(line.slice(4))}</h3>`
      );
    } else if (line.startsWith("## ")) {
      out.push(
        `<h2 style="color:#0F294E; font-size:18px; border-bottom:2px solid #1D4ED8; padding-bottom:6px; margin:26px 0 10px;">${inline(line.slice(3))}</h2>`
      );
    } else if (isLi) {
      out.push(
        `<li style="color:#3A4A63; font-size:14px; line-height:1.7; margin:4px 0;">${inline(line.replace(/^[-*]\s+/, ""))}</li>`
      );
    } else {
      out.push(
        `<p style="color:#3A4A63; font-size:14px; line-height:1.8; margin:8px 0;">${inline(line)}</p>`
      );
    }
  }
  if (inList) out.push("</ul>");
  return out.join("\n");
}

function buildProposalHtml(md: string, clientName: string): string {
  const hoy = new Date().toLocaleDateString("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Propuesta — ${escapeHtml(clientName)}</title></head>
<body style="margin:0; background:#F4F7FB; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
<div style="max-width:720px; margin:0 auto; background:#ffffff; padding:48px 52px;">
  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:34px;">
    <div>
      <p style="margin:0; font-size:20px; font-weight:700; color:#0F294E;">Indexxel</p>
      <p style="margin:2px 0 0; font-size:12px; color:#52657E;">Desarrollo de software a medida — ${SITE_HOST}</p>
    </div>
    <p style="margin:0; font-size:12px; color:#6B7A90;">${hoy}</p>
  </div>
  <div style="background:#0F294E; color:#fff; border-radius:10px; padding:18px 22px; margin-bottom:10px;">
    <p style="margin:0; font-size:15px; font-weight:600; color:#FFFFFF;">Propuesta de desarrollo de software</p>
    <p style="margin:3px 0 0; font-size:13px; color:#C7D3E6;">Preparada para ${escapeHtml(clientName)}</p>
  </div>
${mdToHtmlBody(md)}
  <div style="margin-top:34px; border:1px solid #D8E1EC; border-radius:10px; padding:20px 24px; background:#F4F7FB;">
    <p style="margin:0 0 6px; font-size:13px; font-weight:700; color:#0F294E;">Aceptación de la propuesta</p>
    <p style="margin:0 0 16px; font-size:12px; line-height:1.7; color:#52657E;">
      Para iniciar el proyecto, responde este documento escribiendo “Aprobado” y realiza el
      anticipo del 50%. La propuesta tiene una validez de 15 días calendario desde la fecha de emisión.
    </p>
    <p style="margin:0 0 16px; font-size:12px; line-height:1.7; color:#52657E;">
      ¿Quieres resolver dudas antes de aprobar? Agenda una llamada de 15 minutos aquí:
      <a href="https://cal.com/wvalencia/llamada-inicial" style="color:#1D4ED8;">cal.com/wvalencia/llamada-inicial</a>
    </p>
    <table style="width:100%; border-collapse:collapse; font-size:12px; color:#52657E;">
      <tr>
        <td style="width:50%; padding:0 12px 0 0; vertical-align:bottom;">
          <div style="border-bottom:1px solid #94A3B8; height:34px;"></div>
          <p style="margin:4px 0 0;">Firma del cliente</p>
        </td>
        <td style="width:50%; padding:0 0 0 12px; vertical-align:bottom;">
          <div style="border-bottom:1px solid #94A3B8; height:34px;"></div>
          <p style="margin:4px 0 0;">Fecha de aprobación</p>
        </td>
      </tr>
    </table>
    <p style="margin:14px 0 0; font-size:12px; color:#52657E;">
      <strong style="color:#0F294E;">Indexxel</strong> — Desarrollo de software a medida<br>
      Indexxel · WhatsApp +57 323 6723179 · ${CONTACT_EMAIL}
    </p>
  </div>
  <div style="margin-top:28px; border-top:1px solid #D8E1EC; padding-top:18px;">
    <p style="margin:0; font-size:12px; color:#6B7A90;">
      Indexxel · WhatsApp +57 323 6723179 ·
      <a href="${SITE_URL}" style="color:#52657E;">${SITE_HOST}</a> ·
      <a href="https://cal.com/wvalencia/llamada-inicial" style="color:#52657E;">Agendar 15 min</a>
    </p>
  </div>
</div>
</body></html>`;
}

/** Markdown → texto plano cómodo para pegar en WhatsApp o email. */
function toPlainText(md: string): string {
  return md
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/^###\s*(.+)$/gm, "$1")
    .replace(/^##\s*(.+)$/gm, "▼ $1")
    .replace(/^[-*]\s+/gm, "• ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ── Página ───────────────────────────────────────────────────────────────────

export default function PanelPage() {
  const [session, setSession] = useState("checking"); // checking | out | in
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  // Rol desconocido hasta confirmar: por defecto se niega el acceso de owner.
  const [rol, setRol] = useState<"owner" | "colaborador" | null>(null);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [form, setForm] = useState({
    clientName: "",
    contact: "",
    projectType: "landing",
    need: "",
    budget: "",
    extra: "",
  });
  const [proposal, setProposal] = useState("");
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");
  const [toast, setToast] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }, []);

  // Sesión + historial al cargar
  useEffect(() => {
    fetch("/api/panel/login")
      .then((r) => r.json())
      .then((d) => {
        setRol(d?.rol === "owner" ? "owner" : "colaborador");
        setSession(d?.authed ? "in" : "out");
      })
      .catch(() => setSession("out"));
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {}
  }, []);

  const persistHistory = (items: HistoryItem[]) => {
    setHistory(items);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch {}
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || loggingIn) return;
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/panel/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setPassword("");
        setEmail("");
        setRol(data?.rol === "owner" ? "owner" : "colaborador");
        setSession("in");
      } else {
        setLoginError(data?.error || "No se pudo iniciar sesión.");
      }
    } catch {
      setLoginError("Error de conexión. Intenta de nuevo.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/panel/login", { method: "DELETE" }).catch(() => {});
    setSession("out");
    setProposal("");
  };

  const generate = async () => {
    if (generating) return;
    if (form.clientName.trim().length < 2) {
      setGenError("Escribe el nombre del cliente.");
      return;
    }
    if (form.need.trim().length < 10) {
      setGenError("Describe la necesidad del cliente (mínimo 10 caracteres).");
      return;
    }
    setGenerating(true);
    setGenError("");
    try {
      const res = await fetch("/api/panel/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.proposal) {
        setProposal(data.proposal);
        showToast("✨ Borrador listo — edítalo antes de entregarlo");
      } else {
        setGenError(data?.error || "No se pudo generar el borrador.");
      }
    } catch {
      setGenError("Error de conexión. Intenta de nuevo.");
    } finally {
      setGenerating(false);
    }
  };

  const copyPlain = async () => {
    if (!proposal) return;
    const text = toPlainText(proposal);
    try {
      await navigator.clipboard.writeText(text);
      showToast("📋 Propuesta copiada — pégala en WhatsApp o email");
    } catch {
      showToast("No se pudo copiar: selecciona el texto manualmente.");
    }
  };

  const downloadHtml = () => {
    if (!proposal) return;
    const html = buildProposalHtml(proposal, form.clientName || "cliente");
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug =
      (form.clientName || "cliente")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "cliente";
    a.href = url;
    a.download = `propuesta-${slug}-${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("⬇️ HTML descargado — ábrelo e imprime a PDF si lo necesitas");
  };

  const saveToHistory = () => {
    if (!proposal) return;
    const item: HistoryItem = {
      id: Date.now(),
      date: new Date().toISOString(),
      clientName: form.clientName || "Sin nombre",
      projectType: form.projectType,
      text: proposal,
    };
    persistHistory([item, ...history].slice(0, 20));
    showToast("💾 Guardada en el historial de este navegador");
  };

  const loadFromHistory = (item: HistoryItem) => {
    setForm((f) => ({ ...f, clientName: item.clientName, projectType: item.projectType }));
    setProposal(item.text);
    showToast("Propuesta cargada en el editor");
  };

  const removeFromHistory = (id: number) => {
    persistHistory(history.filter((h) => h.id !== id));
  };

  // ── Pantalla de sesión ─────────────────────────────────────────────────────
  if (session !== "in") {
    return (
      <div className="fixed inset-0 z-[100] overflow-y-auto bg-fondo flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Wordmark tamano={44} className="text-xl font-semibold" />
            </div>
            <h1 className="text-tinta text-xl font-semibold">Panel de propuestas</h1>
            <p className="text-tinta-suave text-sm mt-1">Acceso privado de Indexxel</p>
          </div>
          {session === "checking" ? (
            <p className="text-center text-tinta-suave text-sm">Verificando sesión…</p>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Correo (solo colaboradores)"
                autoComplete="username"
                autoFocus
                aria-label="Correo del colaborador (vacío para Wilson)"
                className="w-full bg-fondo border border-borde rounded-xl px-4 py-3 text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña del panel"
                autoComplete="current-password"
                aria-label="Contraseña del panel"
                className="w-full bg-fondo border border-borde rounded-xl px-4 py-3 text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
              />
              {loginError && (
                <p className="text-red-700 text-xs">{loginError}</p>
              )}
              <button
                type="submit"
                disabled={loggingIn || !password}
                className="w-full bg-acento hover:bg-acento-hover disabled:opacity-40 text-white font-semibold py-3 rounded-xl transition"
              >
                {loggingIn ? "Entrando…" : "Entrar"}
              </button>
              <p className="text-tinta-suave text-[11px] text-center">
                Wilson: correo vacío + tu contraseña. Colaborador: tu correo y
                contraseña asignados.
              </p>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ── Colaborador: solo acceso a proyectos asignados ──────────────────────────
  if (rol !== "owner") {
    return (
      <div className="fixed inset-0 z-[100] overflow-y-auto bg-fondo flex items-center justify-center px-4">
        <div className="w-full max-w-sm text-center">
          <h1 className="text-tinta text-xl font-semibold mb-2">
            Espacio de trabajo
          </h1>
          <p className="text-tinta-suave text-sm leading-relaxed mb-6">
            Tu acceso es a los proyectos que Wilson te asignó: tablero, hitos
            y documentos de esos clientes.
          </p>
          <Link
            href="/panel/proyectos"
            className="inline-block bg-acento hover:bg-acento-hover text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
          >
            Ir a mis proyectos →
          </Link>
          <div className="mt-4">
            <button
              onClick={handleLogout}
              className="text-tinta-suave hover:text-tinta text-xs transition"
            >
              Salir
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Panel principal ─────────────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-fondo">
      <div className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-tinta text-lg sm:text-xl font-semibold">
              Panel de propuestas <span className="text-acento">· privado</span>
            </h1>
            <p className="text-tinta-suave text-xs mt-0.5">
              Genera borradores con IA, edítalos y apruébalos tú. Nada se envía solo.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/panel/crm"
              className="text-tinta-suave hover:text-tinta text-xs border border-borde hover:border-borde-fuerte rounded-lg px-3 py-2 transition"
            >
              🧭 CRM
            </Link>
            <Link
              href="/panel/leads"
              className="text-tinta-suave hover:text-tinta text-xs border border-borde hover:border-borde-fuerte rounded-lg px-3 py-2 transition"
            >
              📊 Leads
            </Link>
            <Link
              href="/panel/proyectos"
              className="text-tinta-suave hover:text-tinta text-xs border border-borde hover:border-borde-fuerte rounded-lg px-3 py-2 transition"
            >
              🗂 Proyectos
            </Link>
            <button
              onClick={handleLogout}
              className="text-tinta-suave hover:text-tinta text-xs border border-borde hover:border-borde-fuerte rounded-lg px-3 py-2 transition"
            >
              Salir
            </button>
          </div>
        </div>

        {/* Aviso de entrega */}
        <div className="bg-acento/10 border border-acento/30 rounded-xl px-4 py-3 mb-6">
          <p className="text-acento text-xs font-semibold mb-1">
            Cómo se entrega una propuesta
          </p>
          <p className="text-tinta-suave text-xs leading-relaxed">
            Genera el borrador → <strong className="text-tinta">edítalo a tu gusto</strong> →
            cópialo y envíalo por WhatsApp/email, o descárgalo como HTML elegante
            (imprimible a PDF). El envío automático directo al cliente llegará en la
            Fase 3, cuando verifiques tu propio dominio en Resend.
          </p>
        </div>

        {/* Formulario del lead */}
        <div className="bg-superficie border border-borde rounded-2xl p-5 mb-6">
          <h2 className="text-tinta text-sm font-semibold mb-4">
            1 · Datos del lead <span className="text-tinta-suave font-normal">(pégalos desde el email del lead)</span>
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              value={form.clientName}
              onChange={(e) => setForm({ ...form, clientName: e.target.value })}
              placeholder="Nombre del cliente *"
              maxLength={80}
              className="bg-fondo border border-borde rounded-xl px-3.5 py-2.5 text-sm text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60 min-w-0"
            />
            <input
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
              placeholder="Contacto (WhatsApp o email)"
              maxLength={120}
              className="bg-fondo border border-borde rounded-xl px-3.5 py-2.5 text-sm text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60 min-w-0"
            />
            <select
              value={form.projectType}
              onChange={(e) => setForm({ ...form, projectType: e.target.value })}
              aria-label="Tipo de proyecto"
              className="bg-fondo border border-borde rounded-xl px-3.5 py-2.5 text-sm text-tinta focus:outline-none focus:border-acento/60 min-w-0"
            >
              {TIPOS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
            <input
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              placeholder="Presupuesto indicado (ej: $2M - $3M COP)"
              maxLength={80}
              className="bg-fondo border border-borde rounded-xl px-3.5 py-2.5 text-sm text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60 min-w-0"
            />
          </div>
          <textarea
            value={form.need}
            onChange={(e) => setForm({ ...form, need: e.target.value })}
            placeholder="Necesidad del cliente * — pega aquí lo que contó en el chat o el resumen del email del lead…"
            rows={4}
            maxLength={2000}
            className="w-full mt-3 bg-fondo border border-borde rounded-xl px-3.5 py-2.5 text-sm text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60 resize-y"
          />
          <textarea
            value={form.extra}
            onChange={(e) => setForm({ ...form, extra: e.target.value })}
            placeholder="Detalles extra (opcional): plazos, referencias, integraciones que mencionó…"
            rows={2}
            maxLength={1500}
            className="w-full mt-3 bg-fondo border border-borde rounded-xl px-3.5 py-2.5 text-sm text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60 resize-y"
          />

          <button
            onClick={generate}
            disabled={generating}
            className="mt-4 w-full sm:w-auto bg-acento hover:bg-acento-hover disabled:opacity-40 text-white font-semibold text-sm px-6 py-3 rounded-xl transition"
          >
            {generating ? "✍️ Redactando borrador…" : "✨ Generar borrador de propuesta"}
          </button>
          {genError && <p className="text-red-700 text-xs mt-3">{genError}</p>}
        </div>

        {/* Borrador editable */}
        {proposal && (
          <div className="bg-superficie border border-borde rounded-2xl p-5 mb-6">
            <h2 className="text-tinta text-sm font-semibold mb-1">
              2 · Borrador — revísalo y edítalo <span className="text-tinta-suave font-normal">(Markdown simple)</span>
            </h2>
            <p className="text-tinta-suave text-xs mb-3">
              Tu requisito: nada sale sin tu aprobación. Todo lo que escribas aquí es
              lo que se copia o descarga.
            </p>
            <textarea
              value={proposal}
              onChange={(e) => setProposal(e.target.value)}
              rows={18}
              className="w-full bg-fondo border border-borde rounded-xl px-4 py-3 text-[13px] text-tinta font-mono leading-relaxed focus:outline-none focus:border-acento/60 resize-y"
            />
            <div className="flex flex-wrap gap-2 mt-4">
              <button
                onClick={copyPlain}
                className="bg-acento hover:bg-acento-hover text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition"
              >
                📋 Copiar para WhatsApp/email
              </button>
              <button
                onClick={downloadHtml}
                className="bg-fondo hover:bg-fondo border border-borde text-tinta text-xs px-4 py-2.5 rounded-lg transition"
              >
                ⬇️ Descargar HTML (PDF)
              </button>
              <button
                onClick={saveToHistory}
                className="bg-fondo hover:bg-fondo border border-borde text-tinta text-xs px-4 py-2.5 rounded-lg transition"
              >
                💾 Guardar en historial
              </button>
              <button
                onClick={generate}
                disabled={generating}
                className="bg-fondo hover:bg-fondo border border-borde text-tinta disabled:opacity-40 text-xs px-4 py-2.5 rounded-lg transition"
              >
                🔄 Regenerar
              </button>
            </div>
          </div>
        )}

        {/* Historial */}
        {history.length > 0 && (
          <div className="bg-superficie border border-borde rounded-2xl p-5 mb-10">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-tinta text-sm font-semibold">
                Historial <span className="text-tinta-suave font-normal">({history.length}/20 · solo este navegador)</span>
              </h2>
              <button
                onClick={() => persistHistory([])}
                className="text-tinta-suave hover:text-red-700 text-[11px] transition"
              >
                Vaciar
              </button>
            </div>
            <ul className="space-y-2">
              {history.map((h) => (
                <li
                  key={h.id}
                  className="flex items-center justify-between gap-3 bg-fondo border border-borde rounded-xl px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-tinta text-sm truncate">
                      {h.clientName}{" "}
                      <span className="text-tinta-suave text-xs">
                        · {TIPOS.find((t) => t.id === h.projectType)?.label || h.projectType}
                      </span>
                    </p>
                    <p className="text-tinta-suave text-[11px]">
                      {new Date(h.date).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => loadFromHistory(h)}
                      className="text-acento hover:text-acento-hover text-xs transition"
                    >
                      Abrir
                    </button>
                    <button
                      onClick={() => removeFromHistory(h.id)}
                      className="text-tinta-suave hover:text-red-700 text-xs transition"
                    >
                      Borrar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="text-tinta-suave text-[11px] text-center pb-6">
          Panel privado · no indexado · WhatsApp {WHATSAPP.replace("57", "+57 ")}
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] bg-acento text-white text-xs font-semibold px-5 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
