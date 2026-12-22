"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CRM_ESTADOS,
  CRM_FUENTES,
  CRM_PRIORIDADES,
  CRM_SERVICIOS,
  CRM_TIPOS_ACTIVIDAD,
  CRM_TIPOS_TAREA,
  etiquetaEstado,
  etiquetaTarea,
} from "@/lib/crm-shared";
import { ETAPAS_PROYECTO } from "@/lib/contacto-opciones";
import {
  Boton,
  Campo,
  EstadoBadge,
  Input,
  PrioridadBadge,
  Seccion,
  Select,
  Textarea,
  Vacio,
  fmtFecha,
  estadoTarea,
} from "./ui";

const diagVacio = {
  problema: "", importancia: "", consecuencia: "", claridad: "",
  presupuesto: "", momento: "", decisor: "",
};

const hoyLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

function datosEditables(lead) {
  return {
    nombre: lead.nombre || "",
    email: lead.email || "",
    telefono: lead.telefono || "",
    whatsapp: lead.whatsapp || "",
    empresa: lead.empresa || "",
    cargo: lead.cargo || "",
    pais: lead.pais || "",
    ciudad: lead.ciudad || "",
    tipoNegocio: lead.tipoNegocio || "",
    sector: lead.sector || "",
    sitioWeb: lead.sitioWeb || "",
    responsable: lead.responsable || "",
    servicio: lead.servicio || "",
    etapaProyecto: lead.etapaProyecto || "",
    presupuesto: lead.presupuesto || "",
    urgencia: lead.urgencia || "",
    fechaEstimada: lead.fechaEstimada || "",
    canal: lead.canal || "",
    campania: lead.campania || "",
    anuncio: lead.anuncio || "",
    referencia: lead.referencia || "",
    landing: lead.landing || "",
    paginaEntrada: lead.paginaEntrada || "",
    descripcion: lead.descripcion || "",
    problema: lead.problema || "",
  };
}

function recomendacion(lead, tareas) {
  if (lead.archivado)
    return {
      titulo: "Lead archivado",
      texto: `${lead.nombre} está fuera de la lista activa y no aparece en el dashboard ni en el pipeline.`,
      accion: "Restáuralo si retoma el contacto o elimínalo si ya no lo necesitas.",
    };
  const pendientes = tareas.filter((t) => t.estado === "pendiente");
  const vencida = pendientes.find((t) => estadoTarea(t.fechaHora) === "vencida");
  if (vencida)
    return {
      titulo: "Seguimiento vencido",
      texto: `${vencida.titulo || etiquetaTarea(vencida.tipo)} con ${lead.nombre}.`,
      accion: "Contactar hoy y reprogramar la próxima acción.",
    };
  if (lead.estado === "propuesta_enviada" || lead.estado === "negociacion")
    return {
      titulo: "Enviar propuesta comercial",
      texto: `Cliente interesado en ${lead.servicio || "su proyecto"}. Ya compartió sus requerimientos y espera una respuesta.`,
      accion: "Enviar cotización y programar seguimiento para dentro de dos días.",
    };
  if (lead.estado === "nuevo" || lead.estado === "pendiente_contacto")
    return {
      titulo: "Contactar al lead",
      texto: `${lead.nombre} llegó por ${lead.canal || lead.origen || "la web"} y aún no tiene primer contacto registrado.`,
      accion: "Escribir por WhatsApp o llamar hoy mismo.",
    };
  if (pendientes.length === 0)
    return {
      titulo: "Definir la próxima acción",
      texto: "Este contacto no tiene un seguimiento programado.",
      accion: "Crear una tarea con fecha e indicar qué vas a hacer.",
    };
  return {
    titulo: "Dar seguimiento",
    texto: `Estado actual: ${etiquetaEstado(lead.estado)}.`,
    accion: pendientes[0].titulo || etiquetaTarea(pendientes[0].tipo),
  };
}

export default function CrmLeadDetail({ id, onClose, onRecargar, notify }) {
  const [data, setData] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [edicion, setEdicion] = useState(null);
  const [editando, setEditando] = useState(false);
  const [datos, setDatos] = useState(null);
  const [guardandoDatos, setGuardandoDatos] = useState(false);
  const [actividad, setActividad] = useState({ tipo: "whatsapp", descripcion: "", resultado: "", responsable: "", proximaAccion: "" });
  const [tarea, setTarea] = useState({ tipo: "llamar", titulo: "", descripcion: "", fechaHora: hoyLocal(), responsable: "" });
  const [oportunidad, setOportunidad] = useState({ nombre: "", servicio: "", descripcion: "", valorEstimado: "", fechaCierreEstimada: "" });

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const res = await fetch(`/api/panel/crm/leads/${id}`, { cache: "no-store" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "No se pudo cargar la ficha");
      setData(d);
      setEdicion({
        estado: d.lead.estado,
        prioridad: d.lead.prioridad,
        notas: d.lead.notas,
        consentimiento: d.lead.consentimiento,
        consentimientoFinalidad: d.lead.consentimientoFinalidad,
        diagnostico: { ...diagVacio, ...d.lead.diagnostico },
      });
      setDatos(datosEditables(d.lead));
      setEditando(false);
    } catch (err) {
      notify(err.message, true);
    } finally {
      setCargando(false);
    }
  }, [id, notify]);

  useEffect(() => { cargar(); }, [cargar]);

  if (cargando || !data || !edicion || !datos) {
    return <Seccion titulo="Ficha del lead"><p className="text-tinta-suave text-sm">Cargando ficha…</p></Seccion>;
  }

  const { lead, interacciones, tareas, oportunidades, consentimientos } = data;
  const rec = recomendacion(lead, tareas);
  const wa = (lead.whatsapp || lead.telefono || "").replace(/\D/g, "");
  const setE = (k) => (e) => setEdicion((v) => ({ ...v, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const setD = (k) => (e) => setEdicion((v) => ({ ...v, diagnostico: { ...v.diagnostico, [k]: e.target.value } }));
  const setCampo = (k) => (e) => setDatos((v) => ({ ...v, [k]: e.target.value }));

  const guardar = async () => {
    try {
      const res = await fetch(`/api/panel/crm/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(edicion),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "No se pudo guardar");
      notify("Ficha actualizada");
      await Promise.all([cargar(), onRecargar()]);
    } catch (err) { notify(err.message, true); }
  };

  const guardarDatos = async () => {
    if (!datos) return;
    if (datos.nombre.trim().length < 2) {
      notify("El nombre es obligatorio", true);
      return;
    }
    setGuardandoDatos(true);
    try {
      const res = await fetch(`/api/panel/crm/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...datos,
          nombre: datos.nombre.trim(),
          email: datos.email.trim(),
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "No se pudo actualizar el lead");
      notify("Datos del lead actualizados");
      await Promise.all([cargar(), onRecargar()]);
    } catch (err) {
      notify(err.message, true);
    } finally {
      setGuardandoDatos(false);
    }
  };

  const archivar = async (valor) => {
    const mensaje = valor
      ? "¿Archivar este lead? Dejará de aparecer en el dashboard, pipeline y lista activa. Podrás restaurarlo cuando quieras."
      : "¿Restaurar este lead a la lista activa?";
    if (!window.confirm(mensaje)) return;
    try {
      const res = await fetch(`/api/panel/crm/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archivado: valor }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "No se pudo archivar el lead");
      notify(valor ? "Lead archivado" : "Lead restaurado");
      await Promise.all([cargar(), onRecargar()]);
    } catch (err) { notify(err.message, true); }
  };

  const eliminar = async () => {
    if (
      !window.confirm(
        `¿Eliminar definitivamente a ${lead.nombre}? Se borrarán su historial de interacciones, seguimientos y oportunidades.`
      )
    )
      return;
    if (!window.confirm("Última confirmación: esta acción no se puede deshacer. ¿Eliminar el lead?")) return;
    try {
      const res = await fetch(`/api/panel/crm/leads/${id}`, { method: "DELETE" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "No se pudo eliminar el lead");
      notify("Lead eliminado");
      await onRecargar();
      onClose();
    } catch (err) { notify(err.message, true); }
  };

  const enviar = async (url, body, mensaje) => {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "No se pudo guardar");
      notify(mensaje);
      await Promise.all([cargar(), onRecargar()]);
      return true;
    } catch (err) { notify(err.message, true); return false; }
  };

  const completarTarea = async (tid) => {
    try {
      const res = await fetch(`/api/panel/crm/tareas/${tid}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: "hecha" }),
      });
      if (!res.ok) throw new Error("No se pudo actualizar la tarea");
      notify("Seguimiento marcado como hecho");
      await Promise.all([cargar(), onRecargar()]);
    } catch (err) { notify(err.message, true); }
  };

  const servicios = [...new Set([...CRM_SERVICIOS, datos.servicio].filter(Boolean))];
  const etapas = [...new Set([...ETAPAS_PROYECTO.map((e) => e.label), datos.etapaProyecto].filter(Boolean))];
  const canales = [...new Set([...CRM_FUENTES, datos.canal].filter(Boolean))];
  const mensajePrincipal = lead.descripcion || lead.problema;

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <button onClick={onClose} className="text-xs text-acento hover:underline mb-2">← Volver al CRM</button>
          <h2 className="text-xl font-semibold text-tinta">
            {lead.nombre}
            {lead.archivado && (
              <span className="ml-2 align-middle text-[11px] font-semibold px-2 py-0.5 rounded-full border bg-gray-500/15 text-tinta-suave border-borde-fuerte">
                Archivado
              </span>
            )}
          </h2>
          <p className="text-sm text-tinta-suave">
            {[lead.cargo, lead.empresa].filter(Boolean).join(" · ")} · Registrado {fmtFecha(lead.creadoEn)}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap justify-end">
          {wa && (
            <a
              href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hola ${lead.nombre}, soy Indexxel. Te escribo sobre ${lead.servicio || "tu proyecto"}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-lg text-sm font-semibold bg-green-600 text-white hover:bg-green-700"
            >
              💬 Abrir WhatsApp
            </a>
          )}
          <Boton variant="ghost" onClick={() => archivar(!lead.archivado)}>
            {lead.archivado ? "↩️ Restaurar" : "📦 Archivar"}
          </Boton>
          <Boton variant="danger" onClick={eliminar}>🗑 Eliminar</Boton>
          <Boton variant="ghost" onClick={onClose}>Cerrar</Boton>
        </div>
      </div>

      {lead.archivado && (
        <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-xl px-4 py-3 mb-5 text-sm">
          📦 Este lead está <strong>archivado</strong>: no aparece en el dashboard, pipeline ni lista activa.
          {lead.archivadoEn ? ` Archivado el ${fmtFecha(lead.archivadoEn, true)}.` : ""}
        </div>
      )}

      <div className="bg-gradient-to-r from-acento/10 to-violet-500/10 border border-acento/30 rounded-xl p-5 mb-5">
        <p className="text-[11px] font-bold uppercase tracking-wide text-acento">¿Qué debes hacer con este contacto?</p>
        <h3 className="text-lg font-semibold text-tinta mt-1">{rec.titulo}</h3>
        <p className="text-sm text-tinta mt-1">{rec.texto}</p>
        <p className="text-sm text-tinta-suave mt-2"><strong>Próxima acción recomendada:</strong> {rec.accion}</p>
      </div>

      <Seccion titulo="Mensaje e idea del proyecto">
        {mensajePrincipal ? (
          <div className="space-y-3 text-sm text-tinta">
            {lead.descripcion && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-tinta-suave mb-1">
                  Mensaje recibido del cliente
                </p>
                <p className="whitespace-pre-wrap leading-relaxed">{lead.descripcion}</p>
              </div>
            )}
            {lead.problema && lead.problema !== lead.descripcion && (
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-tinta-suave mb-1">
                  Problema / necesidad
                </p>
                <p className="whitespace-pre-wrap leading-relaxed">{lead.problema}</p>
              </div>
            )}
          </div>
        ) : (
          <Vacio texto="El cliente no dejó un mensaje en el formulario. Puedes agregarlo con «Editar datos»." />
        )}
      </Seccion>

      <div className="grid lg:grid-cols-2 gap-5">
        <Seccion titulo="Gestión comercial">
          <div className="grid grid-cols-2 gap-3 mb-4">
            <Campo label="Estado comercial">
              <Select value={edicion.estado} onChange={setE("estado")}>
                {CRM_ESTADOS.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
              </Select>
            </Campo>
            <Campo label="Prioridad (independiente del estado)">
              <Select value={edicion.prioridad} onChange={setE("prioridad")}>
                {CRM_PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
              </Select>
            </Campo>
          </div>
          <Campo label="Notas internas">
            <Textarea value={edicion.notas} onChange={setE("notas")} />
          </Campo>
          <label className="flex items-start gap-2 text-xs mt-4 text-tinta">
            <input type="checkbox" checked={edicion.consentimiento} onChange={setE("consentimiento")} className="mt-0.5 accent-acento" />
            Autorización para tratamiento de datos personales (Ley 1581 de 2012).
          </label>
          <div className="mt-3 flex justify-end">
            <Boton onClick={guardar}>Guardar cambios</Boton>
          </div>
          <div className="flex gap-2 flex-wrap mt-4">
            <EstadoBadge estado={lead.estado} label={etiquetaEstado(lead.estado)} />
            <PrioridadBadge prioridad={lead.prioridad} />
          </div>
        </Seccion>

        <Seccion
          titulo="Identificación y contacto"
          accion={
            !editando && (
              <Boton variant="ghost" onClick={() => { setDatos(datosEditables(lead)); setEditando(true); }}>
                ✏️ Editar datos
              </Boton>
            )
          }
        >
          {editando ? (
            <form onSubmit={(e) => { e.preventDefault(); guardarDatos(); }}>
              <div className="grid sm:grid-cols-2 gap-3">
                <Campo label="Nombre *"><Input value={datos.nombre} onChange={setCampo("nombre")} required /></Campo>
                <Campo label="Correo"><Input type="email" value={datos.email} onChange={setCampo("email")} /></Campo>
                <Campo label="Teléfono"><Input value={datos.telefono} onChange={setCampo("telefono")} /></Campo>
                <Campo label="WhatsApp"><Input value={datos.whatsapp} onChange={setCampo("whatsapp")} placeholder="573123456789" /></Campo>
                <Campo label="Empresa"><Input value={datos.empresa} onChange={setCampo("empresa")} /></Campo>
                <Campo label="Cargo o rol"><Input value={datos.cargo} onChange={setCampo("cargo")} /></Campo>
                <Campo label="País"><Input value={datos.pais} onChange={setCampo("pais")} /></Campo>
                <Campo label="Ciudad"><Input value={datos.ciudad} onChange={setCampo("ciudad")} /></Campo>
                <Campo label="Tipo de negocio"><Input value={datos.tipoNegocio} onChange={setCampo("tipoNegocio")} /></Campo>
                <Campo label="Sector"><Input value={datos.sector} onChange={setCampo("sector")} /></Campo>
                <Campo label="Sitio web"><Input value={datos.sitioWeb} onChange={setCampo("sitioWeb")} /></Campo>
                <Campo label="Responsable"><Input value={datos.responsable} onChange={setCampo("responsable")} placeholder="Indexxel" /></Campo>
                <Campo label="Servicio">
                  <Select value={datos.servicio} onChange={setCampo("servicio")}>
                    <option value="">Sin definir</option>
                    {servicios.map((s) => <option key={s} value={s}>{s}</option>)}
                  </Select>
                </Campo>
                <Campo label="Etapa del proyecto">
                  <Select value={datos.etapaProyecto} onChange={setCampo("etapaProyecto")}>
                    <option value="">Sin definir</option>
                    {etapas.map((e) => <option key={e} value={e}>{e}</option>)}
                  </Select>
                </Campo>
                <Campo label="Presupuesto"><Input value={datos.presupuesto} onChange={setCampo("presupuesto")} /></Campo>
                <Campo label="Urgencia"><Input value={datos.urgencia} onChange={setCampo("urgencia")} /></Campo>
                <Campo label="Fecha estimada"><Input value={datos.fechaEstimada} onChange={setCampo("fechaEstimada")} /></Campo>
                <Campo label="Canal">
                  <Select value={datos.canal} onChange={setCampo("canal")}>
                    <option value="">Sin definir</option>
                    {canales.map((f) => <option key={f} value={f}>{f}</option>)}
                  </Select>
                </Campo>
                <Campo label="Campaña"><Input value={datos.campania} onChange={setCampo("campania")} /></Campo>
                <Campo label="Anuncio o grupo"><Input value={datos.anuncio} onChange={setCampo("anuncio")} /></Campo>
                <Campo label="Referencia"><Input value={datos.referencia} onChange={setCampo("referencia")} /></Campo>
              </div>
              <div className="grid gap-3 mt-3">
                <Campo label="Landing de origen"><Input value={datos.landing} onChange={setCampo("landing")} /></Campo>
                <Campo label="Página de entrada / referrer"><Input value={datos.paginaEntrada} onChange={setCampo("paginaEntrada")} /></Campo>
                <Campo label="Idea / mensaje del cliente">
                  <Textarea value={datos.descripcion} onChange={setCampo("descripcion")} />
                </Campo>
                <Campo label="Problema / necesidad">
                  <Textarea value={datos.problema} onChange={setCampo("problema")} />
                </Campo>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <Boton
                  type="button"
                  variant="ghost"
                  onClick={() => { setDatos(datosEditables(lead)); setEditando(false); }}
                >
                  Cancelar
                </Boton>
                <Boton type="submit" disabled={guardandoDatos}>
                  {guardandoDatos ? "Guardando…" : "Guardar datos"}
                </Boton>
              </div>
            </form>
          ) : (
            <>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {[
                  ["Nombre", lead.nombre], ["Empresa", lead.empresa], ["Cargo", lead.cargo],
                  ["Teléfono", lead.telefono], ["WhatsApp", lead.whatsapp], ["Correo", lead.email],
                  ["País", lead.pais], ["Ciudad", lead.ciudad], ["Sector", lead.sector],
                  ["Tipo de negocio", lead.tipoNegocio], ["Sitio web", lead.sitioWeb],
                  ["Servicio", lead.servicio], ["Etapa del proyecto", lead.etapaProyecto], ["Presupuesto", lead.presupuesto],
                  ["Urgencia", lead.urgencia], ["Fecha estimada", lead.fechaEstimada],
                  ["Origen", lead.origen], ["Canal", lead.canal], ["Campaña", lead.campania], ["Anuncio", lead.anuncio],
                  ["Referencia", lead.referencia], ["Landing", lead.landing],
                  ["Página de entrada", lead.paginaEntrada], ["Responsable", lead.responsable],
                  ["Primera visita", fmtFecha(lead.primeraVisita, true)],
                  ["Último contacto", fmtFecha(lead.ultimoContacto, true)],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[11px] text-tinta-suave">{k}</dt>
                    <dd className="text-tinta break-words">{v || "—"}</dd>
                  </div>
                ))}
              </dl>
              {Object.keys(lead.utm || {}).length > 0 && (
                <p className="text-[11px] text-tinta-suave mt-3">
                  UTM: {Object.entries(lead.utm).map(([k, v]) => `${k}=${v}`).join(" · ")}
                </p>
              )}
            </>
          )}
        </Seccion>
      </div>

      <Seccion titulo="Diagnóstico comercial (ficha interna)">
        <p className="text-xs text-tinta-suave mb-3">
          No decide automáticamente si el lead es bueno o malo: ayuda a preparar mejor la reunión y la propuesta.
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            ["problema", "¿Qué problema intenta resolver?"],
            ["importancia", "¿Qué tan importante es para su negocio?"],
            ["consecuencia", "¿Qué pasa si no lo soluciona?"],
            ["claridad", "¿Tiene claro lo que necesita?"],
            ["presupuesto", "¿Dispone de presupuesto?"],
            ["momento", "¿Cuándo espera implementarlo?"],
            ["decisor", "¿Quién toma la decisión?"],
          ].map(([k, label]) => (
            <Campo key={k} label={label}>
              <Input value={edicion.diagnostico[k] || ""} onChange={setD(k)} />
            </Campo>
          ))}
        </div>
        <div className="mt-3 flex justify-end"><Boton onClick={guardar}>Guardar diagnóstico</Boton></div>
      </Seccion>

      <div className="grid lg:grid-cols-2 gap-5">
        <Seccion titulo="Historial de interacciones">
          <form
            className="bg-fondo border border-borde rounded-lg p-3 mb-4 space-y-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!(await enviar(`/api/panel/crm/leads/${id}/interacciones`, actividad, "Interacción registrada"))) return;
              setActividad({ tipo: "whatsapp", descripcion: "", resultado: "", responsable: "", proximaAccion: "" });
            }}
          >
            <div className="grid grid-cols-2 gap-2">
              <Campo label="Tipo">
                <Select value={actividad.tipo} onChange={(e) => setActividad({ ...actividad, tipo: e.target.value })}>
                  {CRM_TIPOS_ACTIVIDAD.map((t) => <option key={t} value={t}>{t}</option>)}
                </Select>
              </Campo>
              <Campo label="Responsable">
                <Input value={actividad.responsable} onChange={(e) => setActividad({ ...actividad, responsable: e.target.value })} placeholder="Indexxel" />
              </Campo>
            </div>
            <Campo label="Descripción de lo conversado">
              <Textarea value={actividad.descripcion} onChange={(e) => setActividad({ ...actividad, descripcion: e.target.value })} />
            </Campo>
            <div className="grid grid-cols-2 gap-2">
              <Campo label="Resultado"><Input value={actividad.resultado} onChange={(e) => setActividad({ ...actividad, resultado: e.target.value })} /></Campo>
              <Campo label="Próxima acción"><Input value={actividad.proximaAccion} onChange={(e) => setActividad({ ...actividad, proximaAccion: e.target.value })} /></Campo>
            </div>
            <p className="text-[11px] text-tinta-suave">
              El historial es manual. No se sincroniza con WhatsApp: usa el botón «Abrir WhatsApp» para la conversación.
            </p>
            <div className="flex justify-end"><Boton type="submit">Registrar interacción</Boton></div>
          </form>

          {interacciones.length === 0 ? (
            <Vacio texto="Sin interacciones registradas todavía." />
          ) : (
            <ol className="relative border-l border-borde ml-2 space-y-4">
              {interacciones.map((i) => (
                <li key={i.id} className="pl-4">
                  <p className="text-sm font-semibold text-tinta capitalize">{i.tipo}</p>
                  <p className="text-[11px] text-tinta-suave">{fmtFecha(i.fechaHora, true)} · {i.responsable || "Indexxel"}</p>
                  <p className="text-sm text-tinta mt-1">{i.descripcion}</p>
                  {i.resultado && <p className="text-xs text-tinta-suave">Resultado: {i.resultado}</p>}
                  {i.proximaAccion && <p className="text-xs text-acento">Próxima: {i.proximaAccion}</p>}
                </li>
              ))}
            </ol>
          )}
        </Seccion>

        <div className="space-y-5">
          <Seccion titulo="Seguimientos y recordatorios">
            <form
              className="bg-fondo border border-borde rounded-lg p-3 mb-4 space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!(await enviar(`/api/panel/crm/leads/${id}/tareas`, tarea, "Seguimiento creado"))) return;
                setTarea({ ...tarea, titulo: "", descripcion: "" });
              }}
            >
              <div className="grid grid-cols-2 gap-2">
                <Campo label="Actividad futura">
                  <Select value={tarea.tipo} onChange={(e) => setTarea({ ...tarea, tipo: e.target.value })}>
                    {CRM_TIPOS_TAREA.map((t) => <option key={t} value={t}>{etiquetaTarea(t)}</option>)}
                  </Select>
                </Campo>
                <Campo label="Fecha y hora">
                  <Input type="datetime-local" value={tarea.fechaHora} onChange={(e) => setTarea({ ...tarea, fechaHora: e.target.value })} />
                </Campo>
              </div>
              <Campo label="Título"><Input value={tarea.titulo} onChange={(e) => setTarea({ ...tarea, titulo: e.target.value })} placeholder={etiquetaTarea(tarea.tipo)} /></Campo>
              <Campo label="Detalle"><Input value={tarea.descripcion} onChange={(e) => setTarea({ ...tarea, descripcion: e.target.value })} /></Campo>
              <div className="flex justify-end"><Boton type="submit">Crear seguimiento</Boton></div>
            </form>
            {tareas.length === 0 ? (
              <Vacio texto="Sin seguimientos programados." />
            ) : (
              <ul className="space-y-2">
                {tareas.map((t) => {
                  const e = estadoTarea(t.fechaHora);
                  return (
                    <li key={t.id} className="flex justify-between gap-2 bg-fondo border border-borde rounded-lg p-2 text-sm">
                      <div className="min-w-0">
                        <p className="font-medium text-tinta truncate">{t.titulo || etiquetaTarea(t.tipo)}</p>
                        <p className="text-[11px] text-tinta-suave">{fmtFecha(t.fechaHora, true)} · {e === "vencida" ? "Vencida" : e === "hoy" ? "Hoy" : "Próxima"}</p>
                      </div>
                      {t.estado === "pendiente" ? (
                        <Boton variant="ghost" onClick={() => completarTarea(t.id)}>Hecha</Boton>
                      ) : (
                        <EstadoBadge estado="ganado" label={t.estado} />
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Seccion>

          <Seccion titulo="Oportunidades comerciales">
            <form
              className="bg-fondo border border-borde rounded-lg p-3 mb-4 space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!(await enviar(`/api/panel/crm/leads/${id}/oportunidades`, oportunidad, "Oportunidad creada"))) return;
                setOportunidad({ nombre: "", servicio: "", descripcion: "", valorEstimado: "", fechaCierreEstimada: "" });
              }}
            >
              <Campo label="Nombre del proyecto"><Input value={oportunidad.nombre} onChange={(e) => setOportunidad({ ...oportunidad, nombre: e.target.value })} placeholder="Tienda online" /></Campo>
              <div className="grid grid-cols-2 gap-2">
                <Campo label="Servicio">
                  <Select value={oportunidad.servicio} onChange={(e) => setOportunidad({ ...oportunidad, servicio: e.target.value })}>
                    <option value="">Sin definir</option>
                    {CRM_SERVICIOS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </Select>
                </Campo>
                <Campo label="Valor estimado (COP)"><Input type="number" min="0" value={oportunidad.valorEstimado} onChange={(e) => setOportunidad({ ...oportunidad, valorEstimado: e.target.value })} /></Campo>
              </div>
              <div className="flex justify-end"><Boton type="submit">+ Crear oportunidad</Boton></div>
            </form>
            {oportunidades.length === 0 ? (
              <Vacio texto="Sin oportunidades asociadas." />
            ) : (
              <ul className="space-y-2">
                {oportunidades.map((o) => (
                  <li key={o.id} className="bg-fondo border border-borde rounded-lg p-2 text-sm">
                    <p className="font-semibold text-tinta">{o.nombre}</p>
                    <p className="text-xs text-tinta-suave">{o.servicio || "Sin servicio"} · {o.valorEstimado ? `$ ${o.valorEstimado.toLocaleString("es-CO")}` : "Sin valor estimado"}</p>
                  </li>
                ))}
              </ul>
            )}
          </Seccion>

          <Seccion titulo="Consentimiento de datos">
            {consentimientos.length === 0 ? (
              <Vacio texto="Sin registro de autorización." />
            ) : (
              <ul className="space-y-1 text-sm">
                {consentimientos.map((c) => (
                  <li key={c.id} className="flex justify-between">
                    <span className="text-tinta">{c.finalidad || "Contacto comercial"}</span>
                    <span className="text-xs text-tinta-suave">{c.autorizado ? "Autorizado" : "No autorizado"} · {fmtFecha(c.fecha)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Seccion>
        </div>
      </div>
    </div>
  );
}
