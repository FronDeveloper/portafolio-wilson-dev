"use client";

/** Piezas visuales reutilizables del CRM (tema claro del panel). */

export function Kpi({ label, value, hint, tono = "normal" }) {
  const color =
    tono === "alerta"
      ? "text-orange-600"
      : tono === "bueno"
      ? "text-emerald-700"
      : "text-tinta";
  return (
    <div className="bg-superficie border border-borde rounded-xl p-4">
      <p className="text-tinta-suave text-xs">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
      {hint && <p className="text-[11px] text-tinta-suave mt-1">{hint}</p>}
    </div>
  );
}

const ESTADO_COLOR = {
  nuevo: "bg-emerald-500/15 text-emerald-700 border-emerald-200",
  pendiente_contacto: "bg-orange-500/15 text-orange-700 border-orange-200",
  contactado: "bg-sky-500/15 text-sky-700 border-sky-200",
  calificado: "bg-blue-500/15 text-blue-700 border-blue-200",
  reunion_programada: "bg-indigo-500/15 text-indigo-700 border-indigo-200",
  propuesta_enviada: "bg-violet-500/15 text-violet-700 border-violet-200",
  negociacion: "bg-amber-500/15 text-amber-700 border-amber-200",
  ganado: "bg-emerald-600/15 text-emerald-800 border-emerald-300",
  perdido: "bg-gray-500/15 text-tinta-suave border-borde-fuerte",
  seguimiento_futuro: "bg-cyan-500/15 text-cyan-700 border-cyan-200",
};

export function EstadoBadge({ estado, label }) {
  return (
    <span
      className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
        ESTADO_COLOR[estado] || ESTADO_COLOR.nuevo
      }`}
    >
      {label || estado}
    </span>
  );
}

export function PrioridadBadge({ prioridad }) {
  const color =
    prioridad === "alta"
      ? "bg-red-500/15 text-red-700 border-red-200"
      : prioridad === "baja"
      ? "bg-gray-500/15 text-tinta-suave border-borde"
      : "bg-amber-500/15 text-amber-700 border-amber-200";
  return (
    <span className={`text-[11px] px-2 py-0.5 rounded-full border ${color}`}>
      {prioridad}
    </span>
  );
}

export function Seccion({ titulo, accion, children }) {
  return (
    <section className="bg-superficie border border-borde rounded-xl p-5 mb-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="font-semibold text-tinta">{titulo}</h3>
        {accion}
      </div>
      {children}
    </section>
  );
}

export function Campo({ label, children, ancho = "full" }) {
  return (
    <label className={`block ${ancho === "full" ? "col-span-2 sm:col-span-1" : ""}`}>
      <span className="block text-[11px] font-semibold text-tinta-suave mb-1">
        {label}
      </span>
      {children}
    </label>
  );
}

export const inputCls =
  "w-full bg-fondo border border-borde rounded-lg px-3 py-2 text-sm text-tinta placeholder-tinta-suave focus:outline-none focus:border-acento";

export function Input(props) {
  return <input {...props} className={`${inputCls} ${props.className || ""}`} />;
}

export function Textarea(props) {
  return (
    <textarea
      {...props}
      className={`${inputCls} resize-y min-h-[76px] ${props.className || ""}`}
    />
  );
}

export function Select({ options = [], children, ...props }) {
  return (
    <select {...props} className={`${inputCls} ${props.className || ""}`}>
      {children ||
        options.map((o) => {
          const value = typeof o === "string" ? o : o.id;
          const label = typeof o === "string" ? o : o.label;
          return (
            <option key={value} value={value}>
              {label}
            </option>
          );
        })}
    </select>
  );
}

export function Boton({ children, variant = "primary", ...props }) {
  const cls =
    variant === "primary"
      ? "bg-acento text-white hover:opacity-90"
      : variant === "ghost"
      ? "border border-borde text-tinta hover:border-acento hover:text-acento"
      : variant === "danger"
      ? "border border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300"
      : "bg-emerald-600 text-white hover:bg-emerald-700";
  return (
    <button
      {...props}
      className={`px-3 py-2 rounded-lg text-sm font-semibold disabled:opacity-40 transition ${cls} ${
        props.className || ""
      }`}
    >
      {children}
    </button>
  );
}

export function Vacio({ texto }) {
  return (
    <p className="text-tinta-suave text-sm bg-fondo border border-dashed border-borde rounded-lg px-4 py-8 text-center">
      {texto}
    </p>
  );
}

export function Barra({ value, max, color = "bg-acento" }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="h-2 rounded-full bg-fondo overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function fmtFecha(iso, conHora = false) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-CO", {
    timeZone: "America/Bogota",
    dateStyle: "medium",
    ...(conHora ? { timeStyle: "short" } : {}),
  });
}

export function estadoTarea(fecha) {
  if (!fecha) return "pendiente";
  const d = new Date(fecha);
  const hoy = new Date();
  const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  if (d < inicioHoy) return "vencida";
  if (d < new Date(inicioHoy.getTime() + 86400000)) return "hoy";
  return "proxima";
}
