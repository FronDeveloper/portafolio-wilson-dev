"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { TableroColaborador } from "@/components/tablero/TableroColaborador";
import { VistaSeguimiento } from "@/components/tablero/VistaSeguimiento";
import { estiloFondo } from "@/lib/tablero-utils";

/**
 * /panel/proyectos — administración del portal de clientes.
 *
 * Wilson crea el proyecto, agrega hitos (etapas), registra pagos y pega
 * el link de Wompi que generó en su panel. El cliente ve todo en
 * /proyecto/<token>. Wilson marca cada pago como pagado cuando lo
 * confirma; no hay cobros automáticos.
 */

// ── Tipos (espejo de lib/proyectos-db.ts, sin importar código servidor) ─────

type EstadoProyecto = "en_progreso" | "en_revision" | "pausado" | "entregado";
type EstadoHito = "pendiente" | "en_curso" | "en_revision" | "completado";
type EstadoPago = "pendiente" | "pagado";

interface ChecklistItem {
  id: string;
  texto: string;
  hecho: boolean;
}

interface Hito {
  id: string;
  titulo: string;
  descripcion: string;
  estado: EstadoHito;
  fecha: string;
  aprobadoPor?: string;
  aprobadoEn?: string;
  asignadoA?: string;
  asignadoNombre?: string;
  checklist?: ChecklistItem[];
}

interface UsuarioPanel {
  id: string;
  email: string;
  nombre: string;
  rol: "owner" | "colaborador";
  activo: boolean;
}

interface Pago {
  id: string;
  concepto: string;
  monto: number;
  moneda: string;
  estado: EstadoPago;
  metodo: string;
  linkPago: string;
  vence: string;
}

type TipoDocumento = "propuesta" | "contrato" | "acta" | "factura" | "otro";

interface Documento {
  id: string;
  tipo: TipoDocumento;
  nombre: string;
  url: string;
  fecha: string;
}

const TIPOS_DOCUMENTO: { id: TipoDocumento; label: string }[] = [
  { id: "propuesta", label: "Propuesta" },
  { id: "contrato", label: "Contrato" },
  { id: "acta", label: "Acta de entrega" },
  { id: "factura", label: "Factura electrónica" },
  { id: "otro", label: "Otro documento" },
];

interface Proyecto {
  id: string;
  token: string;
  cliente: string;
  email: string;
  nombre: string;
  descripcion: string;
  tipo: string;
  estado: EstadoProyecto;
  fechaInicio: string;
  fechaEntrega: string;
  valorTotal: number;
  moneda: string;
  creadoEn: string;
  hitos: Hito[];
  pagos: Pago[];
  documentos: Documento[];
  miembroIds: string[];
}

interface ConfigPagos {
  banco: string;
  tipoCuenta: string;
  numeroCuenta: string;
  titular: string;
  nit: string;
  wompiLink: string;
  nota: string;
}

const ESTADOS_PROYECTO: { id: EstadoProyecto; label: string }[] = [
  { id: "en_progreso", label: "En progreso" },
  { id: "en_revision", label: "En revisión" },
  { id: "pausado", label: "Pausado" },
  { id: "entregado", label: "Entregado ✅" },
];

const ESTADOS_HITO: { id: EstadoHito; label: string }[] = [
  { id: "pendiente", label: "Pendiente" },
  { id: "en_curso", label: "En curso" },
  { id: "en_revision", label: "En revisión" },
  { id: "completado", label: "Completado" },
];

const TIPOS = [
  "Landing / Sitio institucional",
  "E-commerce",
  "SaaS / Sistema a medida",
  "App móvil",
  "Dashboard / Panel admin",
  "Mantenimiento",
  "Otro",
];

const CONFIG_VACIA: ConfigPagos = {
  banco: "",
  tipoCuenta: "",
  numeroCuenta: "",
  titular: "",
  nit: "",
  wompiLink: "",
  nota: "",
};

const inputClass =
  "w-full bg-fondo border border-borde rounded-lg px-3 py-2 text-sm text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60";

function dinero(monto: number, moneda: string): string {
  try {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: moneda || "COP",
      maximumFractionDigits: 0,
    }).format(monto);
  } catch {
    return `${moneda} ${monto}`;
  }
}

function fechaCorta(v: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return "";
  const d = new Date(`${v}T12:00:00`);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });
}

export default function PanelProyectosPage() {
  const [session, setSession] = useState("checking"); // checking | out | in
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  // Rol desconocido hasta que la API lo confirma: nunca se asume "owner".
  const [rol, setRol] = useState<"owner" | "colaborador" | null>(null);
  const [yo, setYo] = useState<UsuarioPanel | null>(null);
  const [usuarios, setUsuarios] = useState<UsuarioPanel[]>([]);

  const esOwner = rol === "owner";
  const miId = yo?.id || "";

  const [tab, setTab] = useState<
    "proyectos" | "tablero" | "mi-tablero" | "seguimiento" | "cobros"
  >("proyectos");
  // Mientras el usuario no elija pestaña, al colaborador se le lleva a
  // "Mi tablero" en cuanto la API confirma su rol.
  const tabTocadaRef = useRef(false);
  const [configured, setConfigured] = useState(true);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [toast, setToast] = useState("");
  // Fondo del tablero del colaborador activo: se pinta en toda la página.
  const [fondoVista, setFondoVista] = useState<string | null>(null);
  const estiloBasePagina = estiloFondo(fondoVista);
  // El fondo se pinta en una capa fija aparte (ver <main>): background-attachment
  // "fixed" obligaba a repintar toda la página en cada frame del arrastre y
  // tumbaría la pestaña en Edge/Chrome con fondos fotográficos.
  const esVistaTablero =
    tab === "tablero" || tab === "mi-tablero" || tab === "seguimiento";

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  }, []);

  const cargar = useCallback(async () => {
    setCargando(true);
    setErrorCarga("");
    try {
      const res = await fetch("/api/panel/proyectos", { cache: "no-store" });
      if (res.status === 401) {
        setSession("out");
        return;
      }
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        setConfigured(!!data.configured);
        setProyectos(data.proyectos || []);
        const rolNuevo = data.rol === "owner" ? "owner" : "colaborador";
        setRol(rolNuevo);
        setYo(data.yo || null);
        setUsuarios(Array.isArray(data.usuarios) ? data.usuarios : []);
      } else {
        setErrorCarga(data?.error || "No se pudieron cargar los proyectos.");
      }
    } catch {
      setErrorCarga("Error de conexión al cargar los proyectos.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/panel/login")
      .then((r) => r.json())
      .then((d) => setSession(d?.authed ? "in" : "out"))
      .catch(() => setSession("out"));
  }, []);

  // Aviso cuando un colaborador es redirigido desde /panel/crm o /panel/leads.
  useEffect(() => {
    if (
      new URLSearchParams(window.location.search).get("aviso") ===
      "sin-acceso-crm"
    ) {
      showToast("El CRM y los leads son de uso exclusivo de Wilson.");
      window.history.replaceState(null, "", "/panel/proyectos");
    }
  }, [showToast]);

  // Arrastre/soltado nativo en el panel: el tablero usa dnd-kit (pointer
  // events). Si el navegador inicia un arrastre nativo (una imagen, un enlace,
  // texto seleccionado o un archivo externo) y se suelta sobre la página, el
  // navegador intenta abrir el recurso soltado y muestra «This page couldn't
  // load». Se cancela el arrastre nativo y se evita que cualquier soltado
  // navegue; los inputs de archivo quedan exentos para poder soltar archivos.
  useEffect(() => {
    const esInputArchivo = (t: EventTarget | null) =>
      t instanceof HTMLInputElement && t.type === "file";
    const enCampoEditable = (t: EventTarget | null) =>
      t instanceof HTMLElement &&
      !!t.closest("input, textarea, [contenteditable='true']");

    const onDragStart = (e: DragEvent) => {
      if (enCampoEditable(e.target)) return;
      e.preventDefault();
    };
    const onDragOver = (e: DragEvent) => {
      if (esInputArchivo(e.target)) return;
      e.preventDefault();
      if (e.dataTransfer) {
        try {
          e.dataTransfer.dropEffect = "none";
        } catch {
          /* dataTransfer puede ser de solo lectura */
        }
      }
    };
    const onDrop = (e: DragEvent) => {
      if (esInputArchivo(e.target)) return;
      e.preventDefault();
    };

    document.addEventListener("dragstart", onDragStart, true);
    document.addEventListener("dragenter", onDragOver, true);
    document.addEventListener("dragover", onDragOver, true);
    document.addEventListener("drop", onDrop, true);
    return () => {
      document.removeEventListener("dragstart", onDragStart, true);
      document.removeEventListener("dragenter", onDragOver, true);
      document.removeEventListener("dragover", onDragOver, true);
      document.removeEventListener("drop", onDrop, true);
    };
  }, []);

  useEffect(() => {
    if (session === "in") cargar();
  }, [session, cargar]);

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
  };

  const copiarEnlace = async (p: Proyecto) => {
    const url = `${window.location.origin}/proyecto/${p.token}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("🔗 Enlace del cliente copiado");
    } catch {
      window.prompt("Copia el enlace para tu cliente:", url);
    }
  };

  const guardarHitoTablero = async (
    proyectoId: string,
    hitoId: string,
    datos: {
      titulo: string;
      descripcion: string;
      fecha: string;
      asignadoA: string;
      estado: EstadoHito;
      checklist: ChecklistItem[];
    }
  ): Promise<boolean> => {
    const asignadoNombre = datos.asignadoA
      ? usuarios.find((u) => u.id === datos.asignadoA)?.nombre
      : undefined;
    setProyectos((prev) =>
      prev.map((p) =>
        p.id !== proyectoId
          ? p
          : {
              ...p,
              hitos: p.hitos.map((h) =>
                h.id === hitoId ? { ...h, ...datos, asignadoNombre } : h
              ),
            }
      )
    );
    try {
      const res = await fetch("/api/panel/proyectos/hitos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: hitoId, ...datos }),
      });
      if (res.ok) {
        showToast("💾 Hito actualizado");
        return true;
      }
      const data = await res.json().catch(() => null);
      showToast(data?.error || "No se pudo guardar el hito.");
      await cargar();
      return false;
    } catch {
      showToast("Error de conexión.");
      await cargar();
      return false;
    }
  };

  const crearHitoTablero = async (
    proyectoId: string,
    estado: EstadoHito,
    titulo: string
  ): Promise<boolean> => {
    try {
      // Si Wilson crea la tarjeta y el proyecto tiene un único colaborador
      // asignado, se le asigna automáticamente para que le aparezca también en
      // «Mis tareas». Con varios colaboradores queda sin asignar para elegir.
      let asignadoA = "";
      if (esOwner) {
        const proyecto = proyectos.find((p) => p.id === proyectoId);
        const idsEquipo = (proyecto?.miembroIds || []).filter((id) =>
          usuarios.some((u) => u.id === id && u.rol === "colaborador" && u.activo)
        );
        if (idsEquipo.length === 1) asignadoA = idsEquipo[0];
      } else {
        asignadoA = miId || "";
      }
      const res = await fetch("/api/panel/proyectos/hitos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proyectoId,
          titulo,
          descripcion: "",
          estado,
          fecha: "",
          checklist: [],
          asignadoA,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        await cargar();
        showToast("✅ Hito agregado");
        return true;
      }
      showToast(data?.error || "No se pudo agregar el hito.");
      return false;
    } catch {
      showToast("Error de conexión.");
      return false;
    }
  };

  const abrirProyecto = (id: string) => {
    tabTocadaRef.current = true;
    setTab("proyectos");
    window.setTimeout(() => {
      document
        .getElementById(`proyecto-${id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const guardarProyecto = async (p: Proyecto, estado: EstadoProyecto) => {
    try {
      const res = await fetch("/api/panel/proyectos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: p.id,
          cliente: p.cliente,
          email: p.email,
          nombre: p.nombre,
          descripcion: p.descripcion,
          tipo: p.tipo,
          estado,
          fechaInicio: p.fechaInicio,
          fechaEntrega: p.fechaEntrega,
          valorTotal: p.valorTotal,
          moneda: p.moneda,
        }),
      });
      if (res.ok) {
        setProyectos((prev) =>
          prev.map((x) => (x.id === p.id ? { ...x, estado } : x))
        );
        showToast("💾 Estado actualizado");
      } else {
        const data = await res.json().catch(() => null);
        showToast(data?.error || "No se pudo actualizar.");
      }
    } catch {
      showToast("Error de conexión.");
    }
  };

  const eliminarProyecto = async (p: Proyecto) => {
    if (
      !window.confirm(
        `¿Eliminar el proyecto "${p.nombre}"? Se borran también sus hitos y pagos. Esta acción no se puede deshacer.`
      )
    )
      return;
    try {
      const res = await fetch("/api/panel/proyectos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: p.id }),
      });
      if (res.ok) {
        setProyectos((prev) => prev.filter((x) => x.id !== p.id));
        showToast("🗑 Proyecto eliminado");
      } else {
        const data = await res.json().catch(() => null);
        showToast(data?.error || "No se pudo eliminar.");
      }
    } catch {
      showToast("Error de conexión.");
    }
  };

  // ── Login ──────────────────────────────────────────────────────────────────

  if (session !== "in") {
    return (
      <main className="min-h-screen bg-fondo flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-acento to-[#a08b5f] flex items-center justify-center text-2xl mb-4">
              🗂
            </div>
            <h1 className="text-tinta text-xl font-semibold">Portal de clientes</h1>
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
              {loginError && <p className="text-red-700 text-xs">{loginError}</p>}
              <button
                type="submit"
                disabled={loggingIn || !password}
                className="w-full bg-acento hover:bg-[#d4c493] disabled:opacity-40 text-white font-semibold py-3 rounded-xl transition"
              >
                {loggingIn ? "Entrando…" : "Entrar"}
              </button>
              <p className="text-tinta-suave text-[11px] text-center">
                Wilson: deja el correo vacío y usa tu contraseña. Colaborador:
                escribe tu correo y tu contraseña.
              </p>
            </form>
          )}
        </div>
      </main>
    );
  }

  // ── Panel ──────────────────────────────────────────────────────────────────

  // Hasta que la API confirme el rol no se muestra ningún control: así un
  // colaborador nunca ve interfaz de owner mientras carga (o si la red falla).
  if (rol === null) {
    return (
      <main className="min-h-screen bg-fondo flex items-center justify-center px-4">
        <div className="text-center space-y-3">
          <p className="text-tinta-suave text-sm">
            {errorCarga || "Verificando acceso…"}
          </p>
          {errorCarga ? (
            <button
              onClick={() => void cargar()}
              className="bg-acento hover:bg-acento-hover text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
            >
              Reintentar
            </button>
          ) : null}
          <div>
            <button
              onClick={() => void handleLogout()}
              className="text-tinta-suave hover:text-tinta text-xs transition"
            >
              Salir
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      className={`tablero-sin-arrastre relative min-h-screen ${fondoVista ? "" : "bg-fondo"}`}
    >
      {estiloBasePagina ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10"
          style={estiloBasePagina}
        />
      ) : null}
      <div
        className={`mx-auto px-4 ${
          esVistaTablero ? "max-w-[1600px] py-3 sm:py-4" : "max-w-5xl py-8 sm:py-10"
        } ${
          // Solo «Mi tablero» es una vista de alto completo: el tablero llena
          // el viewport y las columnas hacen scroll interno (estilo Trello).
          tab === "mi-tablero" ? "lg:flex lg:h-[100dvh] lg:flex-col" : ""
        }`}
      >
        {/* Header */}
        <div
          className={`flex flex-wrap items-center justify-between gap-3 ${
            esVistaTablero ? "mb-3" : "mb-6"
          } ${
            fondoVista
              ? "rounded-2xl bg-superficie/80 px-4 py-3 backdrop-blur-sm"
              : ""
          }`}
        >
          <div>
            <h1 className="text-tinta text-lg sm:text-xl font-semibold">
              Portal de clientes <span className="text-acento">· privado</span>
            </h1>
            <p className="text-tinta-suave text-xs mt-0.5">
              {configured
                ? `${proyectos.length} proyecto${proyectos.length === 1 ? "" : "s"}`
                : "Base de datos sin configurar"}
              {esOwner ? "" : ` · ${yo?.nombre || "Colaborador"}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {esOwner && (
              <>
                <Link
                  href="/panel/crm"
                  className="text-tinta-suave hover:text-tinta text-xs border border-borde hover:border-borde-fuerte rounded-lg px-3 py-2 transition"
                >
                  🧭 CRM
                </Link>
                <Link
                  href="/panel"
                  className="text-tinta-suave hover:text-tinta text-xs border border-borde hover:border-borde-fuerte rounded-lg px-3 py-2 transition"
                >
                  ✍️ Propuestas
                </Link>
                <Link
                  href="/panel/leads"
                  className="text-tinta-suave hover:text-tinta text-xs border border-borde hover:border-borde-fuerte rounded-lg px-3 py-2 transition"
                >
                  📊 Leads
                </Link>
              </>
            )}
            <button
              onClick={handleLogout}
              className="text-tinta-suave hover:text-tinta text-xs border border-borde hover:border-borde-fuerte rounded-lg px-3 py-2 transition"
            >
              Salir
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div
          className={`flex flex-wrap gap-2 ${esVistaTablero ? "mb-3" : "mb-6"} ${
            fondoVista
              ? "w-fit rounded-2xl bg-superficie/80 px-3 py-2 backdrop-blur-sm"
              : ""
          }`}
          role="tablist"
          aria-label="Secciones del portal"
        >
          {(esOwner
            ? [
                { id: "proyectos" as const, label: "🗂 Proyectos" },
                { id: "tablero" as const, label: "📋 Tablero (hitos)" },
                { id: "seguimiento" as const, label: "👁 Seguimiento" },
                { id: "cobros" as const, label: "🏦 Datos de cobro" },
              ]
            : [
                { id: "proyectos" as const, label: "📁 Proyecto" },
                { id: "mi-tablero" as const, label: "🧩 Mi tablero" },
              ]
          ).map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                tabTocadaRef.current = true;
                setTab(t.id);
              }}
              className={`text-xs px-4 py-2 rounded-lg border transition ${
                tab === t.id
                  ? "bg-acento text-white border-acento font-semibold"
                  : "border-borde text-tinta-suave hover:border-borde-fuerte"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* El contenido de la pestaña estira el resto del alto en vistas de
            tablero: así el tablero llena el viewport sin scroll de página. */}
        <div className={tab === "mi-tablero" ? "flex min-h-0 flex-1 flex-col" : undefined}>
        {!configured && (
          <div className="bg-acento/10 border border-acento/30 rounded-xl px-4 py-4 mb-6">
            <p className="text-acento text-xs font-semibold mb-1">
              Falta configurar la base de datos
            </p>
            <p className="text-tinta-suave text-xs leading-relaxed">
              El portal usa la misma base de datos de los leads (
              <code className="bg-tinta/40 px-1 rounded">DATABASE_URL</code> en
              Vercel). Una vez esté configurada, esta pantalla funciona igual que
              /panel/leads.
            </p>
          </div>
        )}

        {configured && tab === "proyectos" && (
          <>
            {esOwner && <Equipo usuarios={usuarios} onCambio={cargar} onToast={showToast} />}
            <Proyectos
              proyectos={proyectos}
              cargando={cargando}
              errorCarga={errorCarga}
              esOwner={esOwner}
              miId={miId}
              usuarios={usuarios}
              onRecargar={cargar}
              onCopiar={copiarEnlace}
              onEstado={guardarProyecto}
              onEliminar={eliminarProyecto}
              onToast={showToast}
            />
          </>
        )}

        {configured && esOwner && tab === "tablero" && (
          <Tablero
            proyectos={proyectos}
            esOwner={esOwner}
            miId={miId}
            usuarios={usuarios}
            cargando={cargando}
            onGuardar={guardarHitoTablero}
            onCrear={crearHitoTablero}
            onAbrir={abrirProyecto}
          />
        )}

        {configured && !esOwner && tab === "mi-tablero" && (
          <TableroColaborador
            proyectos={proyectos}
            usuario={yo}
            usuarios={usuarios}
            onToast={showToast}
            onFondoVista={setFondoVista}
          />
        )}

        {configured && esOwner && tab === "seguimiento" && (
          <VistaSeguimiento proyectos={proyectos} onToast={showToast} />
        )}

        {configured && esOwner && tab === "cobros" && (
          <ConfigCobros onToast={showToast} />
        )}
        </div>

        <p
          className={`text-center text-tinta-suave text-[11px] ${
            esVistaTablero ? "mt-2 pb-0" : "mt-10 pb-6"
          } ${
            fondoVista
              ? "mx-auto w-fit rounded-full bg-superficie/80 px-3 py-1 backdrop-blur-sm"
              : ""
          }`}
        >
          Panel privado · no indexado · los enlaces de cada cliente son únicos
        </p>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] bg-acento text-white text-xs font-semibold px-5 py-3 rounded-xl shadow-xl">
          {toast}
        </div>
      )}
    </main>
  );
}

// ── Sección de proyectos ─────────────────────────────────────────────────────

function Proyectos({
  proyectos,
  cargando,
  errorCarga,
  esOwner,
  miId,
  usuarios,
  onRecargar,
  onCopiar,
  onEstado,
  onEliminar,
  onToast,
}: {
  proyectos: Proyecto[];
  cargando: boolean;
  errorCarga: string;
  esOwner: boolean;
  miId: string;
  usuarios: UsuarioPanel[];
  onRecargar: () => Promise<void>;
  onCopiar: (p: Proyecto) => Promise<void>;
  onEstado: (p: Proyecto, estado: EstadoProyecto) => Promise<void>;
  onEliminar: (p: Proyecto) => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [creando, setCreando] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-4">
        <p className="text-tinta-suave text-xs">
          {esOwner
            ? "Comparte el enlace de cada proyecto con tu cliente: ve avances, hitos, pagos y aprueba las etapas completadas sin crear cuenta. Asigna aquí a los colaboradores que trabajan en cada proyecto."
            : "Información completa de los proyectos que Wilson te asignó: objetivo, lo que pide el cliente, hitos y documentos. Organiza tu trabajo en «Mi tablero»."}
        </p>
        {esOwner && (
          <button
            onClick={() => setCreando((v) => !v)}
            className="shrink-0 bg-acento hover:bg-[#d4c493] text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition"
          >
            {creando ? "Cancelar" : "＋ Nuevo proyecto"}
          </button>
        )}
      </div>

      {creando && (
        <NuevoProyecto
          usuarios={usuarios}
          onCreado={async (aviso) => {
            setCreando(false);
            await onRecargar();
            onToast(aviso || "✅ Proyecto creado · copia el enlace para tu cliente");
          }}
          onToast={onToast}
        />
      )}

      {cargando && <p className="text-tinta-suave text-sm">Cargando proyectos…</p>}

      {!cargando && errorCarga && (
        <div className="bg-red-500/10 border border-red-500/40 rounded-xl px-4 py-3 mb-4">
          <p className="text-red-700 text-xs">{errorCarga}</p>
          <button
            onClick={onRecargar}
            className="text-acento text-xs mt-2 hover:underline"
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !errorCarga && proyectos.length === 0 && (
        <div className="text-center py-16">
          <p className="text-tinta-suave text-sm">
            {esOwner
              ? "Aún no hay proyectos. Crea el primero, asigna a tu colaborador y comparte el enlace con tu cliente."
              : "Aún no tienes proyectos asignados. Cuando Wilson te asigne a un proyecto verás aquí su objetivo, lo que pide el cliente, sus hitos y documentos. Si ya te invitó, pídele que marque tu nombre en «Equipo del proyecto» y pulse «Guardar equipo»."}
          </p>
        </div>
      )}

      <div className="space-y-4">
        {proyectos.map((p) => (
          <ProyectoCard
            key={p.id}
            proyecto={p}
            esOwner={esOwner}
            miId={miId}
            usuarios={usuarios}
            onCopiar={onCopiar}
            onEstado={onEstado}
            onEliminar={onEliminar}
            onRecargar={onRecargar}
            onToast={onToast}
          />
        ))}
      </div>
    </div>
  );
}

// ── Nuevo proyecto ───────────────────────────────────────────────────────────

function NuevoProyecto({
  usuarios,
  onCreado,
  onToast,
}: {
  usuarios: UsuarioPanel[];
  onCreado: (aviso?: string) => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState({
    cliente: "",
    nombre: "",
    email: "",
    descripcion: "",
    tipo: TIPOS[0],
    fechaInicio: "",
    fechaEntrega: "",
    valorTotal: "",
    moneda: "COP",
  });
  const [miembroIds, setMiembroIds] = useState<string[]>([]);
  const [guardando, setGuardando] = useState(false);
  const colaboradores = usuarios.filter((u) => u.rol === "colaborador" && u.activo);

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      const res = await fetch("/api/panel/proyectos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          valorTotal: Number(form.valorTotal) || 0,
          miembroIds,
        }),
      });
      if (res.ok) {
        const asignados = colaboradores.filter((u) => miembroIds.includes(u.id));
        setForm({
          cliente: "",
          nombre: "",
          email: "",
          descripcion: "",
          tipo: TIPOS[0],
          fechaInicio: "",
          fechaEntrega: "",
          valorTotal: "",
          moneda: "COP",
        });
        setMiembroIds([]);
        await onCreado(
          asignados.length
            ? `✅ Proyecto creado y asignado a ${asignados
                .map((u) => u.nombre || u.email)
                .join(", ")} · copia el enlace para tu cliente`
            : "✅ Proyecto creado · copia el enlace para tu cliente"
        );
      } else {
        const data = await res.json().catch(() => null);
        onToast(data?.error || "No se pudo crear el proyecto.");
      }
    } catch {
      onToast("Error de conexión.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form
      onSubmit={crear}
      className="bg-superficie border border-borde rounded-2xl p-5 mb-6 space-y-3"
    >
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">
            Cliente *
          </span>
          <input
            required
            maxLength={120}
            value={form.cliente}
            onChange={(e) => setForm({ ...form, cliente: e.target.value })}
            placeholder="Ej: María Gómez"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">
            Nombre del proyecto *
          </span>
          <input
            required
            maxLength={160}
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            placeholder="Ej: Tienda online Mínimo Studio"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">Email</span>
          <input
            type="email"
            maxLength={160}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="cliente@correo.com"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">Tipo</span>
          <select
            value={form.tipo}
            onChange={(e) => setForm({ ...form, tipo: e.target.value })}
            className={inputClass}
          >
            {TIPOS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">
            Fecha de inicio
          </span>
          <input
            type="date"
            value={form.fechaInicio}
            onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">
            Entrega estimada
          </span>
          <input
            type="date"
            value={form.fechaEntrega}
            onChange={(e) => setForm({ ...form, fechaEntrega: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">
            Valor total
          </span>
          <input
            type="number"
            min={0}
            step={1000}
            value={form.valorTotal}
            onChange={(e) => setForm({ ...form, valorTotal: e.target.value })}
            placeholder="3200000"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">Moneda</span>
          <select
            value={form.moneda}
            onChange={(e) => setForm({ ...form, moneda: e.target.value })}
            className={inputClass}
          >
            <option value="COP">COP</option>
            <option value="USD">USD</option>
          </select>
        </label>
      </div>
      <label className="block">
        <span className="text-tinta-suave text-[11px] mb-1 block">
          Descripción para el cliente
        </span>
        <textarea
          rows={3}
          maxLength={3000}
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          placeholder="Objetivo del proyecto y qué pide el cliente (lo verán el cliente y los colaboradores asignados)…"
          className={inputClass}
        />
      </label>

      <fieldset className="rounded-xl border border-borde bg-fondo/60 p-3">
        <legend className="px-1 text-tinta text-xs font-semibold">
          👥 Asignar colaboradores al proyecto
        </legend>
        <p className="text-tinta-suave text-[11px] leading-relaxed">
          Los colaboradores marcados verán este proyecto en su pestaña «Proyecto» y
          tendrán su propio «Mi tablero» para organizar el trabajo. Si aún no existe
          la cuenta, créala en «Equipo» o después desde la tarjeta del proyecto con
          «Invitar y asignar».
        </p>
        {colaboradores.length === 0 ? (
          <p className="mt-2 text-amber-700 text-[11px]">
            Todavía no hay colaboradores activos. Crea la cuenta en la sección
            «Equipo» (arriba) y luego asígnala aquí o desde la tarjeta del proyecto.
          </p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {colaboradores.map((u) => {
              const marcado = miembroIds.includes(u.id);
              return (
                <label
                  key={u.id}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                    marcado
                      ? "border-acento/60 bg-acento/10 text-tinta"
                      : "border-borde bg-superficie text-tinta-suave hover:border-borde-fuerte"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={marcado}
                    onChange={(e) =>
                      setMiembroIds((prev) =>
                        e.target.checked
                          ? [...prev.filter((x) => x !== u.id), u.id]
                          : prev.filter((x) => x !== u.id)
                      )
                    }
                    className="accent-[#b7a06a]"
                  />
                  <span className="font-medium">{u.nombre || u.email}</span>
                  <span className="text-[10px] text-tinta-suave">{u.email}</span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>

      <button
        type="submit"
        disabled={guardando}
        className="bg-acento hover:bg-[#d4c493] disabled:opacity-40 text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition"
      >
        {guardando ? "Creando…" : "Crear proyecto"}
      </button>
    </form>
  );
}

// ── Tarjeta de proyecto ──────────────────────────────────────────────────────

function ProyectoCard({
  proyecto,
  esOwner,
  miId,
  usuarios,
  onCopiar,
  onEstado,
  onEliminar,
  onRecargar,
  onToast,
}: {
  proyecto: Proyecto;
  esOwner: boolean;
  miId: string;
  usuarios: UsuarioPanel[];
  onCopiar: (p: Proyecto) => Promise<void>;
  onEstado: (p: Proyecto, estado: EstadoProyecto) => Promise<void>;
  onEliminar: (p: Proyecto) => Promise<void>;
  onRecargar: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  // El colaborador ve la información del proyecto desplegada desde el inicio.
  const [abierto, setAbierto] = useState(!esOwner);
  const [cambiando, setCambiando] = useState(false);
  const miembrosAsignados = usuarios.filter(
    (u) =>
      (proyecto.miembroIds || []).includes(u.id) &&
      (u.rol === "colaborador" || u.id === miId)
  );

  const irAlEquipo = () => {
    setAbierto(true);
    window.setTimeout(() => {
      document
        .getElementById(`equipo-proyecto-${proyecto.id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
  };

  const completados = proyecto.hitos.filter(
    (h) => h.estado === "completado"
  ).length;
  const progreso =
    proyecto.hitos.length > 0
      ? Math.round((completados / proyecto.hitos.length) * 100)
      : 0;
  const pagado = proyecto.pagos
    .filter((p) => p.estado === "pagado")
    .reduce((a, p) => a + p.monto, 0);
  const pendiente = proyecto.pagos
    .filter((p) => p.estado === "pendiente")
    .reduce((a, p) => a + p.monto, 0);

  const cambiarEstado = async (estado: EstadoProyecto) => {
    setCambiando(true);
    await onEstado(proyecto, estado);
    setCambiando(false);
  };

  return (
    <div id={`proyecto-${proyecto.id}`} className="bg-superficie border border-borde rounded-2xl p-5 scroll-mt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-tinta font-semibold text-sm">{proyecto.nombre}</p>
          <p className="text-tinta-suave text-xs mt-0.5">
            {proyecto.cliente}
            {proyecto.tipo ? ` · ${proyecto.tipo}` : ""}
            {proyecto.fechaEntrega
              ? ` · entrega ${fechaCorta(proyecto.fechaEntrega)}`
              : ""}
          </p>
          {proyecto.descripcion && (
            <p
              className={`text-tinta-suave text-[11px] mt-1 max-w-xl ${
                esOwner ? "line-clamp-2" : "line-clamp-4 whitespace-pre-line leading-relaxed"
              }`}
            >
              {proyecto.descripcion}
            </p>
          )}
          {esOwner && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-tinta-suave">
              <span>👥 Equipo:</span>
              {miembrosAsignados.length > 0 ? (
                miembrosAsignados.map((u) => (
                  <span
                    key={u.id}
                    className="rounded-full border border-borde bg-fondo px-2 py-0.5 font-medium text-tinta"
                  >
                    {u.nombre || u.email}
                  </span>
                ))
              ) : (
                <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-medium text-amber-800">
                  Sin colaborador asignado
                </span>
              )}
              <button
                type="button"
                onClick={irAlEquipo}
                className="rounded-md border border-acento/40 px-2 py-0.5 font-medium text-acento transition hover:border-acento hover:bg-acento/5"
              >
                {miembrosAsignados.length > 0
                  ? "Editar / invitar equipo"
                  : "＋ Asignar / invitar colaborador"}
              </button>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={proyecto.estado}
            onChange={(e) => cambiarEstado(e.target.value as EstadoProyecto)}
            disabled={cambiando || !esOwner}
            aria-label={`Estado del proyecto ${proyecto.nombre}`}
            className="bg-fondo border border-borde rounded-lg px-2.5 py-1.5 text-xs text-tinta focus:outline-none focus:border-acento/60 disabled:opacity-50"
          >
            {ESTADOS_PROYECTO.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
          {esOwner && (
            <>
              <button
                onClick={() => onCopiar(proyecto)}
                className="text-acento border border-acento/40 hover:border-acento rounded-lg px-3 py-1.5 text-xs transition"
              >
                🔗 Copiar enlace
              </button>
              <a
                href={`/proyecto/${proyecto.token}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-tinta-suave border border-borde hover:border-borde-fuerte rounded-lg px-3 py-1.5 text-xs transition"
              >
                Abrir ↗
              </a>
            </>
          )}
          {esOwner && (
            <button
              onClick={() => onEliminar(proyecto)}
              aria-label={`Eliminar ${proyecto.nombre}`}
              className="text-tinta-suave hover:text-red-700 border border-borde hover:border-red-500/50 rounded-lg px-3 py-1.5 text-xs transition"
            >
              🗑
            </button>
          )}
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-3 gap-3 mt-4 text-xs">
        <div>
          <p className="text-tinta-suave">Avance</p>
          <p className="text-tinta font-semibold">{progreso}%</p>
          <div className="h-1.5 rounded-full bg-fondo mt-1.5 overflow-hidden">
            <div
              className="h-full bg-acento rounded-full"
              style={{ width: `${progreso}%` }}
            />
          </div>
        </div>
        {esOwner ? (
          <>
            <div>
              <p className="text-tinta-suave">Pagado</p>
              <p className="text-emerald-700 font-semibold">
                {dinero(pagado, proyecto.moneda)}
              </p>
            </div>
            <div>
              <p className="text-tinta-suave">Pendiente</p>
              <p className="text-acento font-semibold">
                {dinero(pendiente, proyecto.moneda)}
              </p>
            </div>
          </>
        ) : (
          <>
            <div>
              <p className="text-tinta-suave">Documentos</p>
              <p className="text-tinta font-semibold">
                {(proyecto.documentos || []).length}
              </p>
            </div>
            <div>
              <p className="text-tinta-suave">Hitos</p>
              <p className="text-tinta font-semibold">
                {completados}/{proyecto.hitos.length}
              </p>
            </div>
          </>
        )}
      </div>

      <button
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        className="text-tinta-suave hover:text-tinta text-xs mt-4 border border-borde hover:border-borde-fuerte rounded-lg px-3 py-1.5 transition"
      >
        {abierto
          ? esOwner
            ? "Ocultar equipo, hitos, pagos y documentos"
            : "Ocultar información, hitos y documentos"
          : esOwner
            ? "Gestionar equipo, hitos, pagos y documentos"
            : "Ver información, hitos y documentos"}
      </button>

      {abierto && (
        <div className="mt-5 space-y-6 border-t border-borde pt-5">
          <section aria-label="Información del proyecto">
            <h3 className="text-tinta text-xs font-semibold mb-2">
              Información del proyecto
            </h3>
            <p className="text-tinta-suave text-[11px] font-semibold uppercase tracking-wide mb-1">
              Objetivo · lo que pide el cliente
            </p>
            {proyecto.descripcion ? (
              <p className="text-tinta-suave text-xs leading-relaxed whitespace-pre-line mb-3">
                {proyecto.descripcion}
              </p>
            ) : (
              <p className="text-tinta-suave text-xs mb-3">
                Sin descripción todavía. Wilson la agrega al crear o editar el proyecto.
              </p>
            )}
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-xs">
              <div>
                <dt className="text-tinta-suave">Cliente</dt>
                <dd className="text-tinta font-medium">{proyecto.cliente}</dd>
              </div>
              <div>
                <dt className="text-tinta-suave">Correo del cliente</dt>
                <dd className="text-tinta font-medium break-all">
                  {proyecto.email || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-tinta-suave">Tipo</dt>
                <dd className="text-tinta font-medium">
                  {proyecto.tipo || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-tinta-suave">Inicio</dt>
                <dd className="text-tinta font-medium">
                  {fechaCorta(proyecto.fechaInicio) || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-tinta-suave">Entrega estimada</dt>
                <dd className="text-tinta font-medium">
                  {fechaCorta(proyecto.fechaEntrega) || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-tinta-suave">Estado</dt>
                <dd className="text-tinta font-medium">
                  {ESTADOS_PROYECTO.find((e) => e.id === proyecto.estado)
                    ?.label || proyecto.estado}
                </dd>
              </div>
            </dl>
          </section>
          {esOwner && (
            <div id={`equipo-proyecto-${proyecto.id}`} className="scroll-mt-6">
              <EquipoProyecto
                proyecto={proyecto}
                usuarios={usuarios}
                onRecargar={onRecargar}
                onToast={onToast}
              />
            </div>
          )}
          <Hitos
            proyecto={proyecto}
            esOwner={esOwner}
            miId={miId}
            usuarios={usuarios}
            onRecargar={onRecargar}
            onToast={onToast}
          />
          {esOwner && (
            <Pagos
              proyecto={proyecto}
              onRecargar={onRecargar}
              onToast={onToast}
            />
          )}
          <Documentos
            proyecto={proyecto}
            esOwner={esOwner}
            onRecargar={onRecargar}
            onToast={onToast}
          />
        </div>
      )}
    </div>
  );
}

// ── Equipo asignado al proyecto (solo owner) ────────────────────────────────

function EquipoProyecto({
  proyecto,
  usuarios,
  onRecargar,
  onToast,
}: {
  proyecto: Proyecto;
  usuarios: UsuarioPanel[];
  onRecargar: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const colaboradores = usuarios.filter((u) => u.rol === "colaborador" && u.activo);
  const claveAsignados = (proyecto.miembroIds || []).join(",");
  const [ids, setIds] = useState<string[]>(proyecto.miembroIds || []);
  const [guardando, setGuardando] = useState(false);
  const [form, setForm] = useState({ nombre: "", email: "" });
  const [invitando, setInvitando] = useState(false);

  // Sincroniza la selección cuando el proyecto se recarga desde el servidor.
  useEffect(() => {
    setIds(proyecto.miembroIds || []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proyecto.id, claveAsignados]);

  const sinCambios =
    [...ids].sort().join(",") === [...(proyecto.miembroIds || [])].sort().join(",");
  const asignados = colaboradores.filter((u) => ids.includes(u.id));

  const guardarEquipo = async (nuevosIds: string[], mensaje: string): Promise<boolean> => {
    if (guardando) return false;
    setGuardando(true);
    try {
      const res = await fetch("/api/panel/proyectos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: proyecto.id,
          cliente: proyecto.cliente,
          email: proyecto.email,
          nombre: proyecto.nombre,
          descripcion: proyecto.descripcion,
          tipo: proyecto.tipo,
          estado: proyecto.estado,
          fechaInicio: proyecto.fechaInicio,
          fechaEntrega: proyecto.fechaEntrega,
          valorTotal: proyecto.valorTotal,
          moneda: proyecto.moneda,
          miembroIds: nuevosIds,
        }),
      });
      if (res.ok) {
        setIds(nuevosIds);
        await onRecargar();
        onToast(mensaje);
        return true;
      }
      const data = await res.json().catch(() => null);
      onToast(data?.error || "No se pudo guardar el equipo.");
      return false;
    } catch {
      onToast("Error de conexión.");
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const invitarYAsignar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invitando || guardando) return;
    if (!form.nombre.trim() || !form.email.trim()) return;
    setInvitando(true);
    try {
      const res = await fetch("/api/panel/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: form.nombre.trim(), email: form.email.trim() }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.usuario?.id) {
        if (res.status === 409) {
          await onRecargar();
          onToast(
            "Esa cuenta ya existe: márcala en la lista de colaboradores y pulsa «Guardar equipo»."
          );
        } else {
          onToast(data?.error || "No se pudo crear el colaborador.");
        }
        return;
      }
      const nuevoId = String(data.usuario.id);
      const nuevosIds = ids.includes(nuevoId) ? ids : [...ids, nuevoId];
      const nombreNuevo = data.usuario.nombre || data.usuario.email;
      const ok = await guardarEquipo(
        nuevosIds,
        data.aviso
          ? `${data.aviso} La cuenta quedó asignada al proyecto.`
          : `✅ ${nombreNuevo} invitado y asignado al proyecto`
      );
      if (ok) setForm({ nombre: "", email: "" });
    } catch {
      onToast("Error de conexión.");
    } finally {
      setInvitando(false);
    }
  };

  return (
    <section
      aria-label="Equipo del proyecto"
      className="rounded-xl border border-borde bg-fondo/60 p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-tinta text-xs font-semibold">👥 Equipo del proyecto</h3>
        <span className="text-[11px] text-tinta-suave">
          {asignados.length > 0
            ? `${asignados.length} colaborador${asignados.length === 1 ? "" : "es"} asignado${
                asignados.length === 1 ? "" : "s"
              }`
            : "Nadie asignado todavía"}
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-tinta-suave">
        Marca quién trabaja en este proyecto y pulsa «Guardar equipo». El colaborador
        asignado entra con su correo, ve el objetivo y los hitos en su pestaña
        «Proyecto» y organiza libremente su trabajo en «Mi tablero». Si aún no tiene
        cuenta, invítalo aquí mismo.
      </p>

      {colaboradores.length === 0 ? (
        <p className="mt-2 text-amber-700 text-[11px]">
          Todavía no hay colaboradores activos. Usa el formulario de abajo para crear
          la cuenta e invitarlo.
        </p>
      ) : (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {colaboradores.map((u) => {
            const marcado = ids.includes(u.id);
            return (
              <label
                key={u.id}
                className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                  marcado
                    ? "border-acento/60 bg-acento/10 text-tinta"
                    : "border-borde bg-superficie text-tinta-suave hover:border-borde-fuerte"
                }`}
              >
                <input
                  type="checkbox"
                  checked={marcado}
                  onChange={(e) =>
                    setIds((prev) =>
                      e.target.checked
                        ? [...prev.filter((x) => x !== u.id), u.id]
                        : prev.filter((x) => x !== u.id)
                    )
                  }
                  className="accent-[#b7a06a]"
                />
                <span className="font-medium">{u.nombre || u.email}</span>
                <span className="text-[10px] text-tinta-suave">{u.email}</span>
              </label>
            );
          })}
        </div>
      )}

      {colaboradores.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void guardarEquipo(ids, "👥 Equipo del proyecto actualizado")}
            disabled={guardando || sinCambios}
            className="bg-acento hover:bg-[#d4c493] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
          >
            {guardando ? "Guardando…" : sinCambios ? "Equipo guardado" : "Guardar equipo"}
          </button>
          {asignados.length > 0 && (
            <span className="text-[11px] text-tinta-suave">
              Asignados: {asignados.map((u) => u.nombre || u.email).join(", ")}
            </span>
          )}
          {!sinCambios && (
            <span className="text-[11px] font-medium text-amber-700">
              Hay cambios sin guardar
            </span>
          )}
        </div>
      )}

      <div className="mt-4 border-t border-borde pt-3">
        <p className="text-tinta text-xs font-semibold">
          ＋ Invitar nuevo colaborador y asignarlo
        </p>
        <p className="mt-0.5 text-[11px] text-tinta-suave">
          Se crea su cuenta y le llega un correo (válido 72 h) para definir su
          contraseña. Al terminar queda asignado a este proyecto.
        </p>
        <form onSubmit={invitarYAsignar} className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <label className="sr-only" htmlFor={`invitar-nombre-${proyecto.id}`}>
            Nombre del nuevo colaborador
          </label>
          <input
            id={`invitar-nombre-${proyecto.id}`}
            required
            maxLength={120}
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            placeholder="Nombre (ej: Carlos Pérez)"
            className={inputClass}
          />
          <label className="sr-only" htmlFor={`invitar-email-${proyecto.id}`}>
            Correo del nuevo colaborador
          </label>
          <input
            id={`invitar-email-${proyecto.id}`}
            required
            type="email"
            maxLength={160}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Correo de acceso"
            className={inputClass}
          />
          <button
            type="submit"
            disabled={
              invitando ||
              guardando ||
              !form.nombre.trim() ||
              !form.email.trim()
            }
            className="border border-acento text-acento hover:bg-acento hover:text-white disabled:opacity-40 text-xs font-semibold px-4 py-2 rounded-lg transition"
          >
            {invitando ? "Invitando…" : "Invitar y asignar"}
          </button>
        </form>
      </div>
    </section>
  );
}

// ── Hitos ────────────────────────────────────────────────────────────────────

function Hitos({
  proyecto,
  esOwner,
  miId,
  usuarios,
  onRecargar,
  onToast,
}: {
  proyecto: Proyecto;
  esOwner: boolean;
  miId: string;
  usuarios: UsuarioPanel[];
  onRecargar: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [titulo, setTitulo] = useState("");
  const [fecha, setFecha] = useState("");
  const [asignadoNuevo, setAsignadoNuevo] = useState("");
  const [creando, setCreando] = useState(false);

  const opcionesAsignado = (actual: string) => {
    const base = esOwner
      ? [
          { value: "", label: "Sin asignar (Wilson)" },
          ...usuarios
            .filter((u) => u.rol === "colaborador")
            .map((u) => ({ value: u.id, label: u.nombre || u.email })),
        ]
      : [
          { value: "", label: "Sin asignar" },
          ...(miId ? [{ value: miId, label: "Yo" }] : []),
        ];
    if (actual && !base.some((o) => o.value === actual)) {
      const u = usuarios.find((x) => x.id === actual);
      base.push({ value: actual, label: u?.nombre || u?.email || "Asignado" });
    }
    return base;
  };

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || creando) return;
    setCreando(true);
    try {
      const res = await fetch("/api/panel/proyectos/hitos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proyectoId: proyecto.id,
          titulo,
          fecha,
          asignadoA: esOwner ? asignadoNuevo : miId || "",
        }),
      });
      if (res.ok) {
        setTitulo("");
        setFecha("");
        setAsignadoNuevo("");
        await onRecargar();
        onToast("✅ Hito agregado");
      } else {
        const data = await res.json().catch(() => null);
        onToast(data?.error || "No se pudo agregar el hito.");
      }
    } catch {
      onToast("Error de conexión.");
    } finally {
      setCreando(false);
    }
  };

  const cambiar = async (h: Hito, estado: EstadoHito, asignadoA = h.asignadoA || "") => {
    try {
      const res = await fetch("/api/panel/proyectos/hitos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: h.id,
          titulo: h.titulo,
          descripcion: h.descripcion,
          estado,
          fecha: h.fecha,
          asignadoA,
        }),
      });
      if (res.ok) {
        await onRecargar();
        onToast("💾 Hito actualizado");
      } else {
        const data = await res.json().catch(() => null);
        onToast(data?.error || "No se pudo actualizar.");
      }
    } catch {
      onToast("Error de conexión.");
    }
  };

  const borrar = async (h: Hito) => {
    if (!window.confirm(`¿Eliminar el hito "${h.titulo}"?`)) return;
    try {
      const res = await fetch("/api/panel/proyectos/hitos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: h.id }),
      });
      if (res.ok) {
        await onRecargar();
        onToast("🗑 Hito eliminado");
      } else {
        const data = await res.json().catch(() => null);
        onToast(data?.error || "No se pudo eliminar.");
      }
    } catch {
      onToast("Error de conexión.");
    }
  };

  return (
    <div>
      <h3 className="text-tinta text-xs font-semibold mb-2">Hitos / etapas</h3>

      {proyecto.hitos.length === 0 ? (
        <p className="text-tinta-suave text-xs mb-3">
          Sin hitos todavía. Agrega las etapas que verá el cliente.
        </p>
      ) : (
        <ul className="space-y-2 mb-3">
          {proyecto.hitos.map((h) => (
            <li
              key={h.id}
              className="flex flex-wrap items-center gap-2 bg-fondo border border-borde rounded-lg px-3 py-2"
            >
              <span className="text-tinta text-xs flex-1 min-w-[140px]">
                {h.titulo}
                {h.fecha ? (
                  <span className="text-tinta-suave"> · {fechaCorta(h.fecha)}</span>
                ) : null}
                <span className="block text-[10px] text-tinta-suave mt-0.5">
                  Responsable: {h.asignadoNombre || "Sin asignar"}
                </span>
                {h.aprobadoEn ? (
                  <span className="block text-[10px] text-emerald-700 mt-0.5">
                    ✓ Aprobado por {h.aprobadoPor || "el cliente"} ·{" "}
                    {new Date(h.aprobadoEn).toLocaleDateString("es-CO")}
                  </span>
                ) : null}
              </span>
              <select
                value={h.asignadoA || ""}
                onChange={(e) =>
                  cambiar(h, h.estado, e.target.value)
                }
                aria-label={`Responsable del hito ${h.titulo}`}
                className="bg-fondo border border-borde rounded-md px-2 py-1 text-[11px] text-tinta focus:outline-none focus:border-acento/60"
              >
                {opcionesAsignado(h.asignadoA || "").map((o) => (
                  <option key={o.value || "sin-asignar"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <select
                value={h.estado}
                onChange={(e) => cambiar(h, e.target.value as EstadoHito)}
                aria-label={`Estado del hito ${h.titulo}`}
                className="bg-fondo border border-borde rounded-md px-2 py-1 text-[11px] text-tinta focus:outline-none focus:border-acento/60"
              >
                {ESTADOS_HITO.filter(
                  (e) => esOwner || e.id !== "completado" || h.estado === "completado"
                ).map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.label}
                  </option>
                ))}
              </select>
              {esOwner && (
                <button
                  onClick={() => borrar(h)}
                  aria-label={`Eliminar hito ${h.titulo}`}
                  className="text-tinta-suave hover:text-red-700 text-xs px-1.5"
                >
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={crear} className="flex flex-wrap items-center gap-2">
        <input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          maxLength={160}
          placeholder="Nuevo hito (ej: Diseño aprobado)"
          aria-label="Título del nuevo hito"
          className="flex-1 min-w-[180px] bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
        />
        <input
          type="date"
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          aria-label="Fecha del nuevo hito"
          className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta focus:outline-none focus:border-acento/60"
        />
        {esOwner ? (
          <select
            value={asignadoNuevo}
            onChange={(e) => setAsignadoNuevo(e.target.value)}
            aria-label="Responsable del nuevo hito"
            className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta focus:outline-none focus:border-acento/60"
          >
            {opcionesAsignado("").map((o) => (
              <option key={o.value || "sin-asignar"} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <span className="text-tinta-suave text-[11px] self-center">
            Responsable: tú
          </span>
        )}
        <button
          type="submit"
          disabled={creando || !titulo.trim()}
          className="bg-acento hover:bg-[#d4c493] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
        >
          {creando ? "…" : "Agregar"}
        </button>
      </form>
    </div>
  );
}

// ── Pagos ────────────────────────────────────────────────────────────────────

function Pagos({
  proyecto,
  onRecargar,
  onToast,
}: {
  proyecto: Proyecto;
  onRecargar: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState({
    concepto: "",
    monto: "",
    metodo: "Wompi",
    linkPago: "",
    vence: "",
  });
  const [creando, setCreando] = useState(false);

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creando) return;
    const monto = Number(form.monto);
    if (!form.concepto.trim() || !Number.isFinite(monto) || monto <= 0) {
      onToast("Escribe el concepto y un monto mayor a cero.");
      return;
    }
    setCreando(true);
    try {
      const res = await fetch("/api/panel/proyectos/pagos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proyectoId: proyecto.id,
          concepto: form.concepto,
          monto,
          moneda: proyecto.moneda,
          metodo: form.metodo,
          linkPago: form.linkPago,
          vence: form.vence,
        }),
      });
      if (res.ok) {
        setForm({ concepto: "", monto: "", metodo: "Wompi", linkPago: "", vence: "" });
        await onRecargar();
        onToast("✅ Pago agregado");
      } else {
        const data = await res.json().catch(() => null);
        onToast(data?.error || "No se pudo agregar el pago.");
      }
    } catch {
      onToast("Error de conexión.");
    } finally {
      setCreando(false);
    }
  };

  const cambiarEstado = async (p: Pago, estado: EstadoPago) => {
    try {
      const res = await fetch("/api/panel/proyectos/pagos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: p.id,
          concepto: p.concepto,
          monto: p.monto,
          moneda: p.moneda,
          estado,
          metodo: p.metodo,
          linkPago: p.linkPago,
          vence: p.vence,
        }),
      });
      if (res.ok) {
        await onRecargar();
        onToast(estado === "pagado" ? "💰 Pago confirmado" : "Pago marcado pendiente");
      } else {
        const data = await res.json().catch(() => null);
        onToast(data?.error || "No se pudo actualizar.");
      }
    } catch {
      onToast("Error de conexión.");
    }
  };

  const borrar = async (p: Pago) => {
    if (!window.confirm(`¿Eliminar el pago "${p.concepto}"?`)) return;
    try {
      const res = await fetch("/api/panel/proyectos/pagos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: p.id }),
      });
      if (res.ok) {
        await onRecargar();
        onToast("🗑 Pago eliminado");
      } else {
        const data = await res.json().catch(() => null);
        onToast(data?.error || "No se pudo eliminar.");
      }
    } catch {
      onToast("Error de conexión.");
    }
  };

  return (
    <div>
      <h3 className="text-tinta text-xs font-semibold mb-2">Pagos</h3>

      {proyecto.pagos.length === 0 ? (
        <p className="text-tinta-suave text-xs mb-3">
          Sin pagos registrados. Puedes registrar el anticipo y el saldo.
        </p>
      ) : (
        <ul className="space-y-2 mb-3">
          {proyecto.pagos.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center gap-2 bg-fondo border border-borde rounded-lg px-3 py-2"
            >
              <span className="text-tinta text-xs flex-1 min-w-[150px]">
                {p.concepto}
                <span className="text-tinta-suave">
                  {" "}
                  · {dinero(p.monto, p.moneda)}
                  {p.metodo ? ` · ${p.metodo}` : ""}
                </span>
              </span>
              <button
                onClick={() =>
                  cambiarEstado(p, p.estado === "pagado" ? "pendiente" : "pagado")
                }
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border transition ${
                  p.estado === "pagado"
                    ? "text-emerald-700 border-emerald-500/40 bg-emerald-500/10"
                    : "text-acento border-acento/40 bg-acento/10"
                }`}
              >
                {p.estado === "pagado" ? "Pagado ✓" : "Marcar pagado"}
              </button>
              <button
                onClick={() => borrar(p)}
                aria-label={`Eliminar pago ${p.concepto}`}
                className="text-tinta-suave hover:text-red-700 text-xs px-1.5"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={crear} className="grid sm:grid-cols-2 gap-2">
        <input
          value={form.concepto}
          onChange={(e) => setForm({ ...form, concepto: e.target.value })}
          maxLength={160}
          placeholder="Concepto (ej: Anticipo 50%)"
          aria-label="Concepto del nuevo pago"
          className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
        />
        <input
          type="number"
          min={0}
          step={1000}
          value={form.monto}
          onChange={(e) => setForm({ ...form, monto: e.target.value })}
          placeholder={`Monto en ${proyecto.moneda}`}
          aria-label="Monto del nuevo pago"
          className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
        />
        <select
          value={form.metodo}
          onChange={(e) => setForm({ ...form, metodo: e.target.value })}
          aria-label="Método de pago"
          className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta focus:outline-none focus:border-acento/60"
        >
          <option value="Wompi">Wompi</option>
          <option value="Transferencia">Transferencia</option>
          <option value="Otro">Otro</option>
        </select>
        <input
          value={form.linkPago}
          onChange={(e) => setForm({ ...form, linkPago: e.target.value })}
          maxLength={500}
          placeholder="Link de pago Wompi (opcional)"
          aria-label="Link de pago Wompi"
          className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
        />
        <input
          type="date"
          value={form.vence}
          onChange={(e) => setForm({ ...form, vence: e.target.value })}
          aria-label="Fecha de vencimiento del pago"
          className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta focus:outline-none focus:border-acento/60"
        />
        <button
          type="submit"
          disabled={creando}
          className="bg-acento hover:bg-[#d4c493] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
        >
          {creando ? "…" : "Agregar pago"}
        </button>
      </form>
      <p className="text-tinta-suave text-[11px] mt-2">
        Crea el link de pago en tu panel de Wompi y pégalo aquí: el cliente lo
        verá como botón &quot;Pagar con Wompi&quot;. Los cobros no son automáticos;
        tú confirmas cada pago.
      </p>
    </div>
  );
}

// ── Documentos del proyecto ──────────────────────────────────────────────────

function Documentos({
  proyecto,
  esOwner,
  onRecargar,
  onToast,
}: {
  proyecto: Proyecto;
  esOwner: boolean;
  onRecargar: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState({
    tipo: "propuesta" as TipoDocumento,
    nombre: "",
    url: "",
    fecha: "",
  });
  const [creando, setCreando] = useState(false);

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creando) return;
    if (!form.nombre.trim()) {
      onToast("Escribe un nombre para el documento.");
      return;
    }
    if (!/^https?:\/\//i.test(form.url.trim())) {
      onToast("El enlace debe empezar por http:// o https://");
      return;
    }
    setCreando(true);
    try {
      const res = await fetch("/api/panel/proyectos/documentos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proyectoId: proyecto.id, ...form }),
      });
      if (res.ok) {
        setForm({ tipo: "propuesta", nombre: "", url: "", fecha: "" });
        await onRecargar();
        onToast("📎 Documento agregado al portal");
      } else {
        const data = await res.json().catch(() => null);
        onToast(data?.error || "No se pudo agregar el documento.");
      }
    } catch {
      onToast("Error de conexión.");
    } finally {
      setCreando(false);
    }
  };

  const borrar = async (d: Documento) => {
    if (!window.confirm(`¿Quitar el documento "${d.nombre}" del portal?`)) return;
    try {
      const res = await fetch("/api/panel/proyectos/documentos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proyectoId: proyecto.id, id: d.id }),
      });
      if (res.ok) {
        await onRecargar();
        onToast("🗑 Documento quitado");
      } else {
        const data = await res.json().catch(() => null);
        onToast(data?.error || "No se pudo quitar el documento.");
      }
    } catch {
      onToast("Error de conexión.");
    }
  };

  const etiqueta = (tipo: TipoDocumento) =>
    TIPOS_DOCUMENTO.find((t) => t.id === tipo)?.label || "Documento";
  const docs = proyecto.documentos || [];

  return (
    <div>
      <h3 className="text-tinta text-xs font-semibold mb-2">
        Documentos del proyecto
      </h3>

      {docs.length === 0 ? (
        <p className="text-tinta-suave text-xs mb-3">
          Sin documentos todavía. Agrega los enlaces a la propuesta, el contrato
          firmado, el acta de entrega o las facturas electrónicas (DIAN).
        </p>
      ) : (
        <ul className="space-y-2 mb-3">
          {docs.map((d) => (
            <li
              key={d.id}
              className="flex flex-wrap items-center gap-2 bg-fondo border border-borde rounded-lg px-3 py-2"
            >
              <span className="text-tinta text-xs flex-1 min-w-[160px]">
                <span className="text-acento font-semibold">
                  {etiqueta(d.tipo)}
                </span>{" "}
                · {d.nombre}
                {d.fecha ? (
                  <span className="text-tinta-suave"> · {fechaCorta(d.fecha)}</span>
                ) : null}
              </span>
              <a
                href={d.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-tinta-suave hover:text-tinta text-[11px] border border-borde hover:border-borde-fuerte rounded-md px-2 py-1 transition"
              >
                Abrir ↗
              </a>
              {esOwner && (
                <button
                  onClick={() => borrar(d)}
                  aria-label={`Quitar documento ${d.nombre}`}
                  className="text-tinta-suave hover:text-red-700 text-xs px-1.5"
                >
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={crear} className="grid sm:grid-cols-2 gap-2">
        <select
          value={form.tipo}
          onChange={(e) =>
            setForm({ ...form, tipo: e.target.value as TipoDocumento })
          }
          aria-label="Tipo de documento"
          className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta focus:outline-none focus:border-acento/60"
        >
          {TIPOS_DOCUMENTO.filter(
            (t) => esOwner || (t.id !== "contrato" && t.id !== "factura")
          ).map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        <input
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          maxLength={160}
          placeholder="Nombre (ej: Contrato firmado)"
          aria-label="Nombre del documento"
          className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
        />
        <input
          value={form.url}
          onChange={(e) => setForm({ ...form, url: e.target.value })}
          maxLength={1000}
          placeholder="Enlace https:// (Drive, Dropbox, PDF firmado…)"
          aria-label="Enlace del documento"
          className="sm:col-span-2 bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
        />
        <input
          type="date"
          value={form.fecha}
          onChange={(e) => setForm({ ...form, fecha: e.target.value })}
          aria-label="Fecha del documento"
          className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta focus:outline-none focus:border-acento/60"
        />
        <button
          type="submit"
          disabled={creando}
          className="bg-acento hover:bg-[#d4c493] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
        >
          {creando ? "…" : "Agregar documento"}
        </button>
      </form>
      <p className="text-tinta-suave text-[11px] mt-2">
        El cliente verá estos enlaces en la sección «Documentos del proyecto» de
        su portal privado. Asegúrate de que el enlace tenga permiso de lectura
        para él.
      </p>
    </div>
  );
}

// ── Tablero de trabajo ───────────────────────────────────────────────────────

function Tablero({
  proyectos,
  esOwner,
  miId,
  usuarios,
  cargando,
  onGuardar,
  onCrear,
  onAbrir,
}: {
  proyectos: Proyecto[];
  esOwner: boolean;
  miId: string;
  usuarios: UsuarioPanel[];
  cargando: boolean;
  onGuardar: (
    proyectoId: string,
    hitoId: string,
    datos: {
      titulo: string;
      descripcion: string;
      fecha: string;
      asignadoA: string;
      estado: EstadoHito;
      checklist: ChecklistItem[];
    }
  ) => Promise<boolean>;
  onCrear: (proyectoId: string, estado: EstadoHito, titulo: string) => Promise<boolean>;
  onAbrir: (id: string) => void;
}) {
  const [texto, setTexto] = useState("");
  // El colaborador ve por defecto todos los hitos de sus proyectos (incluidos
  // los que Wilson aún no le asignó); puede filtrar por «Mis tareas».
  const [alcance, setAlcance] = useState("todos");
  const [proyectoFiltro, setProyectoFiltro] = useState("todos");
  const [soloAtrasados, setSoloAtrasados] = useState(false);
  const [nuevoPorColumna, setNuevoPorColumna] = useState<Record<string, string>>({});
  const [creandoColumna, setCreandoColumna] = useState<string | null>(null);
  const inputsPorColumna = useRef<Record<string, HTMLInputElement | null>>({});

  // Editor de tarjeta (panel lateral)
  const [editando, setEditando] = useState<{ proyecto: Proyecto; hito: Hito } | null>(null);
  const [formEdicion, setFormEdicion] = useState({
    titulo: "",
    descripcion: "",
    fecha: "",
    asignadoA: "",
    estado: "pendiente" as EstadoHito,
  });
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);
  const [errorEdicion, setErrorEdicion] = useState("");
  const [itemsChecklist, setItemsChecklist] = useState<ChecklistItem[]>([]);
  const [nuevoItem, setNuevoItem] = useState("");

  const hoy = new Date().toLocaleDateString("en-CA");

  const base = (
    proyectoFiltro === "todos"
      ? proyectos
      : proyectos.filter((p) => p.id === proyectoFiltro)
  ).flatMap((p) => p.hitos.map((h) => ({ proyecto: p, hito: h })));
  const atrasado = (h: Hito) =>
    !!h.fecha && h.fecha < hoy && h.estado !== "completado";

  const filtradas = base.filter(({ proyecto: p, hito: h }) => {
    if (alcance === "mios" && h.asignadoA !== miId) return false;
    if (alcance === "sin_asignar" && h.asignadoA) return false;
    if (soloAtrasados && !atrasado(h)) return false;
    const q = texto.trim().toLowerCase();
    if (q && !`${h.titulo} ${h.descripcion} ${p.nombre} ${p.cliente}`.toLowerCase().includes(q))
      return false;
    return true;
  });

  const totalAtrasados = base.filter((t) => atrasado(t.hito)).length;
  const totalSinAsignar = base.filter((t) => !t.hito.asignadoA).length;

  const mover = (p: Proyecto, h: Hito, estado: EstadoHito) =>
    onGuardar(p.id, h.id, {
      titulo: h.titulo,
      descripcion: h.descripcion || "",
      fecha: h.fecha || "",
      asignadoA: h.asignadoA || "",
      estado,
      checklist: h.checklist || [],
    });

  const soltar = (e: React.DragEvent, estado: EstadoHito) => {
    e.preventDefault();
    const crudo = e.dataTransfer.getData("text/plain");
    const [proyectoId, hitoId] = crudo.split(":");
    const proyecto = proyectos.find((p) => p.id === proyectoId);
    const hito = proyecto?.hitos.find((h) => h.id === hitoId);
    if (proyecto && hito) void mover(proyecto, hito, estado);
  };

  const abrirEditor = (proyecto: Proyecto, hito: Hito) => {
    setEditando({ proyecto, hito });
    setFormEdicion({
      titulo: hito.titulo,
      descripcion: hito.descripcion || "",
      fecha: hito.fecha || "",
      asignadoA: hito.asignadoA || "",
      estado: hito.estado,
    });
    setItemsChecklist((hito.checklist || []).map((i) => ({ ...i })));
    setNuevoItem("");
    setErrorEdicion("");
  };

  const guardarEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editando || guardandoEdicion) return;
    if (!formEdicion.titulo.trim()) {
      setErrorEdicion("El título es obligatorio.");
      return;
    }
    setGuardandoEdicion(true);
    const bien = await onGuardar(editando.proyecto.id, editando.hito.id, {
      ...formEdicion,
      titulo: formEdicion.titulo.trim(),
      checklist: itemsChecklist,
    });
    setGuardandoEdicion(false);
    if (bien) setEditando(null);
    else setErrorEdicion("No se pudo guardar. Revisa el aviso en pantalla.");
  };

  const opcionesResponsableEditor = () => {
    const actual = formEdicion.asignadoA;
    if (esOwner) {
      const ops = [
        { value: "", label: "Sin asignar (Wilson)" },
        ...usuarios
          .filter((u) => u.rol === "colaborador")
          .map((u) => ({ value: u.id, label: u.nombre || u.email })),
      ];
      return ops;
    }
    const ops = [
      { value: "", label: "Sin asignar" },
      ...(miId ? [{ value: miId, label: "Yo" }] : []),
    ];
    if (actual && actual !== miId) {
      ops.push({
        value: actual,
        label: editando?.hito.asignadoNombre || "Asignado por Wilson",
      });
    }
    return ops;
  };

  const crearEnColumna = async (estado: EstadoHito) => {
    const titulo = (nuevoPorColumna[estado] || "").trim();
    if (!titulo || proyectoFiltro === "todos" || creandoColumna) return;
    setCreandoColumna(estado);
    const bien = await onCrear(proyectoFiltro, estado, titulo);
    setCreandoColumna(null);
    if (bien) {
      setNuevoPorColumna((prev) => ({ ...prev, [estado]: "" }));
      // La tarjeta recién creada debe quedar visible: limpia filtros que
      // pudieran ocultarla (búsqueda, solo atrasados o alcance).
      setTexto("");
      setSoloAtrasados(false);
      if (!esOwner && alcance !== "todos") setAlcance("todos");
    }
  };

  const enfocarNuevaTarjeta = (estado: EstadoHito) => {
    const input = inputsPorColumna.current[estado];
    if (!input) return;
    input.scrollIntoView({ behavior: "smooth", block: "center" });
    input.focus();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar hito, proyecto o cliente…"
          aria-label="Buscar en el tablero"
          className="flex-1 min-w-[180px] bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
        />
        <select
          value={alcance}
          onChange={(e) => setAlcance(e.target.value)}
          aria-label="Alcance del tablero"
          className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta focus:outline-none focus:border-acento/60"
        >
          {esOwner ? (
            <>
              <option value="todos">Todos los proyectos</option>
              <option value="sin_asignar">Sin asignar</option>
            </>
          ) : (
            <>
              <option value="todos">Todos (mis proyectos)</option>
              <option value="mios">Mis tareas</option>
              <option value="sin_asignar">Sin asignar</option>
            </>
          )}
        </select>
        <select
          value={proyectoFiltro}
          onChange={(e) => setProyectoFiltro(e.target.value)}
          aria-label="Filtrar por proyecto"
          className="bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta focus:outline-none focus:border-acento/60"
        >
          <option value="todos">Todos los proyectos</option>
          {proyectos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre} · {p.cliente}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 text-xs text-tinta-suave">
          <input
            type="checkbox"
            checked={soloAtrasados}
            onChange={(e) => setSoloAtrasados(e.target.checked)}
            className="accent-[#b7a06a]"
          />
          Solo atrasados
        </label>
      </div>

      <p className="text-tinta-suave text-xs mb-4">
        {totalAtrasados} atrasado{totalAtrasados === 1 ? "" : "s"} ·{" "}
        {totalSinAsignar} sin asignar · Arrastra las tarjetas para cambiar el
        estado, haz clic en una tarjeta para editarla
        {proyectoFiltro === "todos"
          ? ". Elige un proyecto en el filtro para añadir tarjetas nuevas o usa el selector de cada tarjeta en móvil."
          : ". Usa «＋ Nueva» en la cabecera de cada columna para añadir una tarjeta."}
      </p>

      {cargando ? (
        <p className="text-tinta-suave text-sm">Cargando tablero…</p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 items-start">
          {ESTADOS_HITO.map((col) => {
            const tarjetas = filtradas.filter((t) => t.hito.estado === col.id);
            return (
              <section
                key={col.id}
                aria-label={col.label}
                onDragOver={(e) => {
                  // El colaborador no puede soltar tarjetas en «Completado».
                  if (esOwner || col.id !== "completado") e.preventDefault();
                }}
                onDrop={(e) => {
                  if (esOwner || col.id !== "completado") soltar(e, col.id);
                }}
                className="bg-superficie border border-borde rounded-2xl p-3 min-h-[140px] w-[300px] shrink-0 xl:w-auto xl:flex-1"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-tinta text-xs font-semibold">
                    {col.label}{" "}
                    <span className="text-tinta-suave font-normal">
                      ({tarjetas.length})
                    </span>
                  </h3>
                  {proyectoFiltro !== "todos" && (
                    <button
                      type="button"
                      onClick={() => enfocarNuevaTarjeta(col.id)}
                      className="shrink-0 rounded-md border border-borde px-2 py-1 text-[10px] font-medium text-tinta-suave transition hover:border-acento/50 hover:text-acento"
                      aria-label={`Añadir tarjeta en ${col.label}`}
                    >
                      ＋ Nueva
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  {tarjetas.map(({ proyecto: p, hito: h }) => (
                    <article
                      key={`${p.id}-${h.id}`}
                      draggable
                      onDragStart={(e) =>
                        e.dataTransfer.setData("text/plain", `${p.id}:${h.id}`)
                      }
                      onClick={() => abrirEditor(p, h)}
                      title="Clic para editar"
                      className="bg-fondo border border-borde rounded-xl p-3 cursor-grab active:cursor-grabbing hover:border-acento/50 transition"
                    >
                      <p className="text-tinta text-xs font-semibold leading-snug">
                        {h.titulo}
                      </p>
                      {h.descripcion &&
                        (() => {
                          const lineas = h.descripcion
                            .split("\n")
                            .map((l) => l.trim())
                            .filter(Boolean);
                          const vinetas = lineas
                            .filter((l) => /^[-•*]\s+/.test(l))
                            .map((l) => l.replace(/^[-•*]\s+/, ""));
                          if (vinetas.length > 0) {
                            return (
                              <ul className="list-disc pl-4 mt-1 space-y-0.5">
                                {vinetas.slice(0, 3).map((v, i) => (
                                  <li
                                    key={i}
                                    className="text-tinta-suave text-[11px] line-clamp-1"
                                  >
                                    {v}
                                  </li>
                                ))}
                              </ul>
                            );
                          }
                          return (
                            <p className="text-tinta-suave text-[11px] mt-1 line-clamp-2">
                              {h.descripcion}
                            </p>
                          );
                        })()}
                      <p className="text-tinta-suave text-[11px] mt-1">
                        {p.nombre} · {p.cliente}
                      </p>
                      <p className="text-[11px] mt-1.5 flex flex-wrap gap-x-2 gap-y-1">
                        <span className="text-tinta-suave">
                          👤 {h.asignadoNombre || "Sin asignar"}
                        </span>
                        {h.fecha && (
                          <span className={atrasado(h) ? "text-red-700 font-semibold" : "text-tinta-suave"}>
                            📅 {fechaCorta(h.fecha)}
                            {atrasado(h) ? " · atrasado" : ""}
                          </span>
                        )}
                        <span className="text-tinta-suave">
                          📎 {(p.documentos || []).length}
                        </span>
                        {(h.checklist || []).length > 0 && (
                          <span
                            className={
                              (h.checklist || []).every((i) => i.hecho)
                                ? "text-emerald-700 font-semibold"
                                : "text-tinta-suave"
                            }
                          >
                            ☑ {(h.checklist || []).filter((i) => i.hecho).length}/
                            {(h.checklist || []).length}
                          </span>
                        )}
                        {p.pagos.some((pg) => pg.estado === "pendiente") && (
                          <span className="text-acento">Pago pendiente</span>
                        )}
                      </p>
                      {h.aprobadoEn && (
                        <p className="text-[11px] text-emerald-700 mt-1">
                          ✓ Aprobado por {h.aprobadoPor || "el cliente"}
                        </p>
                      )}
                      <div
                        className="flex items-center gap-2 mt-2.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <select
                          value={h.estado}
                          onChange={(e) =>
                            void mover(p, h, e.target.value as EstadoHito)
                          }
                          aria-label={`Mover ${h.titulo}`}
                          className="bg-fondo border border-borde rounded-md px-2 py-1 text-[11px] text-tinta focus:outline-none focus:border-acento/60"
                        >
                          {ESTADOS_HITO.filter(
                            (e) => esOwner || e.id !== "completado" || h.estado === "completado"
                          ).map((e) => (
                            <option key={e.id} value={e.id}>
                              {e.label}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => onAbrir(p.id)}
                          className="text-acento text-[11px] hover:underline"
                        >
                          Abrir proyecto ↗
                        </button>
                      </div>
                    </article>
                  ))}
                  {tarjetas.length === 0 && (
                    <p className="text-tinta-suave text-[11px] py-4 text-center">
                      Sin tarjetas
                    </p>
                  )}
                </div>
                {proyectoFiltro !== "todos" && (
                  <form
                    className="mt-3 flex items-center gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void crearEnColumna(col.id);
                    }}
                  >
                    <input
                      ref={(el) => {
                        inputsPorColumna.current[col.id] = el;
                      }}
                      value={nuevoPorColumna[col.id] || ""}
                      onChange={(e) =>
                        setNuevoPorColumna((prev) => ({
                          ...prev,
                          [col.id]: e.target.value,
                        }))
                      }
                      maxLength={160}
                      placeholder="Nueva tarjeta…"
                      aria-label={`Nueva tarjeta en ${col.label}`}
                      className="flex-1 min-w-0 bg-fondo border border-borde rounded-lg px-2.5 py-1.5 text-[11px] text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
                    />
                    <button
                      type="submit"
                      disabled={
                        creandoColumna === col.id ||
                        !(nuevoPorColumna[col.id] || "").trim()
                      }
                      className="shrink-0 bg-acento hover:bg-[#d4c493] disabled:opacity-40 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg transition"
                    >
                      {creandoColumna === col.id ? "…" : "＋ Añadir"}
                    </button>
                  </form>
                )}
              </section>
            );
          })}
        </div>
      )}

      {editando && (
        <div
          className="fixed inset-0 z-[120] bg-black/50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Editar tarjeta"
          onClick={() => setEditando(null)}
        >
          <div
            className="w-full max-w-md h-full overflow-y-auto bg-superficie border-l border-borde p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-tinta-suave text-[11px]">
                  {editando.proyecto.nombre} · {editando.proyecto.cliente}
                </p>
                <h3 className="text-tinta text-sm font-semibold mt-0.5">
                  Editar tarjeta
                </h3>
              </div>
              <button
                onClick={() => setEditando(null)}
                aria-label="Cerrar editor"
                className="text-tinta-suave hover:text-tinta text-lg leading-none px-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={guardarEditor} className="mt-5 space-y-4">
              <label className="block">
                <span className="text-tinta-suave text-[11px] mb-1 block">
                  Título
                </span>
                <input
                  required
                  maxLength={160}
                  value={formEdicion.titulo}
                  onChange={(e) =>
                    setFormEdicion({ ...formEdicion, titulo: e.target.value })
                  }
                  aria-label="Título del hito"
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="text-tinta-suave text-[11px] mb-1 block">
                  Descripción
                </span>
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={formEdicion.descripcion}
                  onChange={(e) =>
                    setFormEdicion({
                      ...formEdicion,
                      descripcion: e.target.value,
                    })
                  }
                  placeholder="Qué hay que hacer, criterios de aceptación, enlaces… (líneas con «- » se ven como viñetas)"
                  aria-label="Descripción del hito"
                  className={inputClass}
                />
              </label>
              <div>
                <span className="text-tinta-suave text-[11px] mb-1 block">
                  Checklist ·{" "}
                  {itemsChecklist.filter((i) => i.hecho).length}/
                  {itemsChecklist.length} listas. Para pasar esta tarjeta a
                  «En revisión» o «Completado» deben estar todas marcadas.
                </span>
                {itemsChecklist.length > 0 && (
                  <ul className="space-y-1.5 mb-2">
                    {itemsChecklist.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-2 bg-fondo border border-borde rounded-lg px-2.5 py-1.5"
                      >
                        <input
                          type="checkbox"
                          checked={item.hecho}
                          onChange={(e) =>
                            setItemsChecklist((prev) =>
                              prev.map((x) =>
                                x.id === item.id
                                  ? { ...x, hecho: e.target.checked }
                                  : x
                              )
                            )
                          }
                          aria-label={`Marcar: ${item.texto}`}
                          className="accent-[#b7a06a]"
                        />
                        <span
                          className={`flex-1 text-xs ${
                            item.hecho
                              ? "text-tinta-suave line-through"
                              : "text-tinta"
                          }`}
                        >
                          {item.texto}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setItemsChecklist((prev) =>
                              prev.filter((x) => x.id !== item.id)
                            )
                          }
                          aria-label={`Quitar ítem: ${item.texto}`}
                          className="text-tinta-suave hover:text-red-700 text-xs px-1"
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex items-center gap-2">
                  <input
                    value={nuevoItem}
                    onChange={(e) => setNuevoItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key !== "Enter") return;
                      e.preventDefault();
                      const textoItem = nuevoItem.trim();
                      if (!textoItem) return;
                      setItemsChecklist((prev) => [
                        ...prev,
                        {
                          id: `ui-${Date.now()}-${prev.length}`,
                          texto: textoItem,
                          hecho: false,
                        },
                      ]);
                      setNuevoItem("");
                    }}
                    maxLength={200}
                    placeholder="Nueva subtarea… (Enter para añadir)"
                    aria-label="Nueva subtarea del checklist"
                    className="flex-1 min-w-0 bg-fondo border border-borde rounded-lg px-3 py-2 text-xs text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento/60"
                  />
                  <button
                    type="button"
                    disabled={!nuevoItem.trim()}
                    onClick={() => {
                      const textoItem = nuevoItem.trim();
                      if (!textoItem) return;
                      setItemsChecklist((prev) => [
                        ...prev,
                        {
                          id: `ui-${Date.now()}-${prev.length}`,
                          texto: textoItem,
                          hecho: false,
                        },
                      ]);
                      setNuevoItem("");
                    }}
                    className="shrink-0 bg-acento hover:bg-[#d4c493] disabled:opacity-40 text-white text-xs font-semibold px-3 py-2 rounded-lg transition"
                  >
                    Añadir
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-tinta-suave text-[11px] mb-1 block">
                    Fecha objetivo
                  </span>
                  <input
                    type="date"
                    value={formEdicion.fecha}
                    onChange={(e) =>
                      setFormEdicion({ ...formEdicion, fecha: e.target.value })
                    }
                    aria-label="Fecha objetivo del hito"
                    className={inputClass}
                  />
                </label>
                <label className="block">
                  <span className="text-tinta-suave text-[11px] mb-1 block">
                    Responsable
                  </span>
                  <select
                    value={formEdicion.asignadoA}
                    onChange={(e) =>
                      setFormEdicion({
                        ...formEdicion,
                        asignadoA: e.target.value,
                      })
                    }
                    aria-label="Responsable del hito"
                    className={inputClass}
                  >
                    {opcionesResponsableEditor().map((o) => (
                      <option key={o.value || "sin-asignar"} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="text-tinta-suave text-[11px] mb-1 block">
                  Estado
                </span>
                <select
                  value={formEdicion.estado}
                  onChange={(e) =>
                    setFormEdicion({
                      ...formEdicion,
                      estado: e.target.value as EstadoHito,
                    })
                  }
                  aria-label="Estado del hito"
                  className={inputClass}
                >
                  {ESTADOS_HITO.filter(
                    (e) =>
                      esOwner ||
                      e.id !== "completado" ||
                      formEdicion.estado === "completado"
                  ).map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.label}
                    </option>
                  ))}
                </select>
              </label>
              {!esOwner && (
                <p className="text-tinta-suave text-[11px] leading-relaxed">
                  Solo Wilson marca «Completado». Al entregar tu trabajo, deja
                  el hito en «En revisión».
                </p>
              )}
              {errorEdicion && (
                <p className="text-red-700 text-xs">{errorEdicion}</p>
              )}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={guardandoEdicion}
                  className="bg-acento hover:bg-[#d4c493] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
                >
                  {guardandoEdicion ? "Guardando…" : "Guardar cambios"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditando(null)}
                  className="text-tinta-suave hover:text-tinta text-xs border border-borde hover:border-borde-fuerte rounded-lg px-4 py-2 transition"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Equipo (cuentas de colaboradores, solo owner) ───────────────────────────

function Equipo({
  usuarios,
  onCambio,
  onToast,
}: {
  usuarios: UsuarioPanel[];
  onCambio: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState({ nombre: "", email: "" });
  const [creando, setCreando] = useState(false);

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creando) return;
    setCreando(true);
    try {
      const res = await fetch("/api/panel/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        setForm({ nombre: "", email: "" });
        await onCambio();
        onToast(
          data?.aviso ||
            "✅ Colaborador creado · invitación enviada a su correo"
        );
      } else {
        onToast(data?.error || "No se pudo crear el colaborador.");
      }
    } catch {
      onToast("Error de conexión.");
    } finally {
      setCreando(false);
    }
  };

  const reenviar = async (u: UsuarioPanel) => {
    try {
      const res = await fetch("/api/panel/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accion: "reenviar", id: u.id }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        onToast(
          data?.aviso || "📧 Invitación reenviada a su correo"
        );
      } else {
        onToast(data?.error || "No se pudo reenviar la invitación.");
      }
    } catch {
      onToast("Error de conexión.");
    }
  };

  const alternar = async (u: UsuarioPanel) => {
    try {
      const res = await fetch("/api/panel/usuarios", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: u.id, activo: !u.activo }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        await onCambio();
        onToast(u.activo ? "🚫 Colaborador desactivado" : "✅ Colaborador activado");
      } else {
        onToast(data?.error || "No se pudo actualizar.");
      }
    } catch {
      onToast("Error de conexión.");
    }
  };

  const colaboradores = usuarios.filter((u) => u.rol === "colaborador");

  return (
    <section className="bg-superficie border border-borde rounded-2xl p-5 mb-6">
      <h2 className="text-tinta text-xs font-semibold mb-1">👥 Equipo</h2>
      <p className="text-tinta-suave text-[11px] leading-relaxed mb-3">
        Cada colaborador entra con su propio correo y solo ve los proyectos que
        le asignes. Al crearlo recibe un correo con un enlace (válido 72
        horas) para crear su contraseña; si no lo activa, usa «Reenviar
        invitación». Desactivar la cuenta corta su acceso de inmediato.
      </p>

      {colaboradores.length > 0 ? (
        <ul className="space-y-2 mb-4">
          {colaboradores.map((u) => (
            <li
              key={u.id}
              className="flex flex-wrap items-center gap-2 bg-fondo border border-borde rounded-lg px-3 py-2"
            >
              <span className="text-tinta text-xs flex-1 min-w-[160px]">
                {u.nombre || u.email}
                <span className="text-tinta-suave"> · {u.email}</span>
              </span>
              <span
                className={`text-[11px] font-semibold ${
                  u.activo ? "text-emerald-700" : "text-red-700"
                }`}
              >
                {u.activo ? "Activo" : "Desactivado"}
              </span>
              <button
                onClick={() => reenviar(u)}
                className="text-tinta-suave hover:text-tinta text-[11px] border border-borde hover:border-borde-fuerte rounded-md px-2 py-1 transition"
              >
                📧 Reenviar invitación
              </button>
              <button
                onClick={() => alternar(u)}
                className="text-tinta-suave hover:text-tinta text-[11px] border border-borde hover:border-borde-fuerte rounded-md px-2 py-1 transition"
              >
                {u.activo ? "Desactivar" : "Activar"}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-tinta-suave text-xs mb-4">
          Sin colaboradores todavía. Crea aquí la cuenta y luego asígnala al proyecto
          desde la tarjeta del proyecto («Asignar / invitar colaborador») o directamente
          al crear un proyecto nuevo.
        </p>
      )}

      <form onSubmit={crear} className="grid sm:grid-cols-2 gap-2">
        <input
          required
          maxLength={120}
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          placeholder="Nombre (ej: Carlos Pérez)"
          aria-label="Nombre del colaborador"
          className={inputClass}
        />
        <input
          required
          type="email"
          maxLength={160}
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="Correo de acceso"
          aria-label="Correo del colaborador"
          className={inputClass}
        />
        <button
          type="submit"
          disabled={creando}
          className="sm:col-span-2 justify-self-start bg-acento hover:bg-[#d4c493] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
        >
          {creando ? "Creando…" : "Crear colaborador e invitar"}
        </button>
      </form>
    </section>
  );
}

// ── Datos de cobro ───────────────────────────────────────────────────────────

function ConfigCobros({ onToast }: { onToast: (msg: string) => void }) {
  const [config, setConfig] = useState<ConfigPagos>(CONFIG_VACIA);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    fetch("/api/panel/config-pagos", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.config) setConfig({ ...CONFIG_VACIA, ...d.config });
      })
      .catch(() => {})
      .finally(() => setCargando(false));
  }, []);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardando) return;
    setGuardando(true);
    try {
      const res = await fetch("/api/panel/config-pagos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      if (res.ok) {
        onToast("💾 Datos de cobro guardados");
      } else {
        const data = await res.json().catch(() => null);
        onToast(data?.error || "No se pudo guardar.");
      }
    } catch {
      onToast("Error de conexión.");
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return <p className="text-tinta-suave text-sm">Cargando datos de cobro…</p>;
  }

  return (
    <form
      onSubmit={guardar}
      className="bg-superficie border border-borde rounded-2xl p-5 space-y-3"
    >
      <p className="text-tinta-suave text-xs leading-relaxed">
        Estos datos aparecen en el portal de todos los clientes que tengan pagos
        pendientes por transferencia. Se guardan una sola vez.
      </p>
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">Banco</span>
          <input
            value={config.banco}
            onChange={(e) => setConfig({ ...config, banco: e.target.value })}
            placeholder="Ej: Bancolombia"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">
            Tipo de cuenta
          </span>
          <input
            value={config.tipoCuenta}
            onChange={(e) => setConfig({ ...config, tipoCuenta: e.target.value })}
            placeholder="Ahorros / Corriente"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">
            Número de cuenta
          </span>
          <input
            value={config.numeroCuenta}
            onChange={(e) =>
              setConfig({ ...config, numeroCuenta: e.target.value })
            }
            placeholder="000-000000-00"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">Titular</span>
          <input
            value={config.titular}
            onChange={(e) => setConfig({ ...config, titular: e.target.value })}
            placeholder="Nombre completo"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">
            NIT / C.C.
          </span>
          <input
            value={config.nit}
            onChange={(e) => setConfig({ ...config, nit: e.target.value })}
            placeholder="Opcional"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-tinta-suave text-[11px] mb-1 block">
            Link base de Wompi (opcional)
          </span>
          <input
            value={config.wompiLink}
            onChange={(e) => setConfig({ ...config, wompiLink: e.target.value })}
            placeholder="https://checkout.wompi.co/l/..."
            className={inputClass}
          />
        </label>
      </div>
      <label className="block">
        <span className="text-tinta-suave text-[11px] mb-1 block">
          Nota para el cliente
        </span>
        <textarea
          rows={3}
          value={config.nota}
          onChange={(e) => setConfig({ ...config, nota: e.target.value })}
          placeholder="Ej: envía el comprobante por WhatsApp y confirma tu pago el mismo día."
          className={inputClass}
        />
      </label>
      <button
        type="submit"
        disabled={guardando}
        className="bg-acento hover:bg-[#d4c493] disabled:opacity-40 text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition"
      >
        {guardando ? "Guardando…" : "Guardar datos de cobro"}
      </button>
    </form>
  );
}
