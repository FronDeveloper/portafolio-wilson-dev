"use client";

import { useState } from "react";
import {
  CRM_ESTADOS,
  CRM_FUENTES,
  CRM_PRIORIDADES,
  CRM_SERVICIOS,
  etiquetaEstado,
} from "@/lib/crm-shared";
import { ETAPAS_PROYECTO } from "@/lib/contacto-opciones";
import {
  Campo,
  EstadoBadge,
  Input,
  PrioridadBadge,
  Seccion,
  Select,
  Textarea,
  Vacio,
  Boton,
  fmtFecha,
} from "./ui";

const VACIO = {
  nombre: "", empresa: "", cargo: "", telefono: "", whatsapp: "", email: "",
  pais: "Colombia", ciudad: "", tipoNegocio: "", sector: "", sitioWeb: "",
  servicio: "", etapaProyecto: "", problema: "", descripcion: "", presupuesto: "", urgencia: "",
  fechaEstimada: "", canal: "", campania: "", anuncio: "", referencia: "",
  utm_source: "", utm_medium: "", utm_campaign: "", landing: "", paginaEntrada: "",
  calidad: "", consentimiento: false,
};

export default function CrmLeads({ leads, onAbrir, onRecargar, notify }) {
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState("todos");
  const [archivadoFiltro, setArchivadoFiltro] = useState("activos");
  const [form, setForm] = useState(VACIO);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const cambiar = (k) => (e) =>
    setForm((f) => ({
      ...f,
      [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  const filtrados = leads.filter((l) => {
    if (archivadoFiltro === "activos" && l.archivado) return false;
    if (archivadoFiltro === "archivados" && !l.archivado) return false;
    const texto = `${l.nombre} ${l.empresa} ${l.email} ${l.whatsapp} ${l.telefono} ${l.servicio} ${l.etapaProyecto} ${l.tipoNegocio} ${l.descripcion} ${l.problema}`.toLowerCase();
    return (
      (estado === "todos" || l.estado === estado) &&
      (!q || texto.includes(q.toLowerCase()))
    );
  });

  const guardar = async (e) => {
    e.preventDefault();
    if (form.nombre.trim().length < 2) return notify("Escribe el nombre del contacto", true);
    setGuardando(true);
    try {
      const utm = {};
      if (form.utm_source) utm.utm_source = form.utm_source;
      if (form.utm_medium) utm.utm_medium = form.utm_medium;
      if (form.utm_campaign) utm.utm_campaign = form.utm_campaign;
      const res = await fetch("/api/panel/crm/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          nombre: form.nombre.trim(),
          prioridad: form.calidad || "media",
          calidad: undefined,
          utm,
          consentimientoFinalidad: form.consentimiento
            ? "Gestión comercial y contacto sobre los servicios de Indexxel"
            : "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "No se pudo guardar el lead");
      notify("Lead creado correctamente");
      setForm(VACIO);
      setMostrarForm(false);
      await onRecargar();
      if (data.lead?.id) onAbrir(data.lead.id);
    } catch (err) {
      notify(err.message, true);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div>
      <Seccion
        titulo={`Leads (${filtrados.length})`}
        accion={
          <div className="flex gap-2 flex-wrap">
            <Boton variant="ghost" onClick={() => setMostrarForm((v) => !v)}>
              {mostrarForm ? "Cancelar" : "+ Nuevo lead"}
            </Boton>
          </div>
        }
      >
        <div className="flex flex-wrap gap-3 mb-4">
          <Input
            placeholder="Buscar por nombre, empresa, correo, WhatsApp o mensaje…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="max-w-sm"
          />
          <Select value={estado} onChange={(e) => setEstado(e.target.value)} className="max-w-[220px]">
            <option value="todos">Todos los estados</option>
            {CRM_ESTADOS.map((e) => (
              <option key={e.id} value={e.id}>{e.label}</option>
            ))}
          </Select>
          <Select value={archivadoFiltro} onChange={(e) => setArchivadoFiltro(e.target.value)} className="max-w-[210px]">
            <option value="activos">Leads activos</option>
            <option value="todos">Activos y archivados</option>
            <option value="archivados">Solo archivados</option>
          </Select>
        </div>

        {mostrarForm && (
          <form onSubmit={guardar} className="bg-fondo border border-borde rounded-lg p-4 mb-5">
            <p className="text-xs text-tinta-suave mb-4">
              Solo el nombre es obligatorio. Los demás campos se completan cuando el contacto los proporcione.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <Campo label="Nombre *"><Input value={form.nombre} onChange={cambiar("nombre")} required /></Campo>
              <Campo label="Empresa"><Input value={form.empresa} onChange={cambiar("empresa")} /></Campo>
              <Campo label="Cargo o rol"><Input value={form.cargo} onChange={cambiar("cargo")} /></Campo>
              <Campo label="Correo"><Input type="email" value={form.email} onChange={cambiar("email")} /></Campo>
              <Campo label="Teléfono"><Input value={form.telefono} onChange={cambiar("telefono")} /></Campo>
              <Campo label="WhatsApp (digits)"><Input value={form.whatsapp} onChange={cambiar("whatsapp")} placeholder="573123456789" /></Campo>
              <Campo label="País"><Input value={form.pais} onChange={cambiar("pais")} /></Campo>
              <Campo label="Ciudad"><Input value={form.ciudad} onChange={cambiar("ciudad")} /></Campo>
              <Campo label="Tipo de negocio"><Input value={form.tipoNegocio} onChange={cambiar("tipoNegocio")} /></Campo>
              <Campo label="Sector"><Input value={form.sector} onChange={cambiar("sector")} /></Campo>
              <Campo label="Sitio web"><Input value={form.sitioWeb} onChange={cambiar("sitioWeb")} /></Campo>
              <Campo label="Servicio solicitado">
                <Select value={form.servicio} onChange={cambiar("servicio")}>
                  <option value="">Sin definir</option>
                  {CRM_SERVICIOS.map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
              </Campo>
              <Campo label="Etapa del proyecto">
                <Select value={form.etapaProyecto} onChange={cambiar("etapaProyecto")}>
                  <option value="">Sin definir</option>
                  {ETAPAS_PROYECTO.map((e) => <option key={e.id} value={e.label}>{e.label}</option>)}
                </Select>
              </Campo>
              <Campo label="Presupuesto"><Input value={form.presupuesto} onChange={cambiar("presupuesto")} placeholder="$2.000.000 – $3.000.000 COP" /></Campo>
              <Campo label="Urgencia"><Input value={form.urgencia} onChange={cambiar("urgencia")} /></Campo>
              <Campo label="Fecha estimada"><Input value={form.fechaEstimada} onChange={cambiar("fechaEstimada")} /></Campo>
              <Campo label="Canal">
                <Select value={form.canal} onChange={cambiar("canal")}>
                  <option value="">Sin definir</option>
                  {CRM_FUENTES.map((f) => <option key={f} value={f}>{f}</option>)}
                </Select>
              </Campo>
              <Campo label="Campaña"><Input value={form.campania} onChange={cambiar("campania")} /></Campo>
              <Campo label="Anuncio / grupo"><Input value={form.anuncio} onChange={cambiar("anuncio")} /></Campo>
              <Campo label="Referido por"><Input value={form.referencia} onChange={cambiar("referencia")} /></Campo>
              <Campo label="UTM source"><Input value={form.utm_source} onChange={cambiar("utm_source")} /></Campo>
              <Campo label="UTM medium"><Input value={form.utm_medium} onChange={cambiar("utm_medium")} /></Campo>
              <Campo label="UTM campaign"><Input value={form.utm_campaign} onChange={cambiar("utm_campaign")} /></Campo>
              <Campo label="Landing de origen"><Input value={form.landing} onChange={cambiar("landing")} /></Campo>
              <Campo label="Página de entrada"><Input value={form.paginaEntrada} onChange={cambiar("paginaEntrada")} /></Campo>
              <Campo label="Prioridad">
                <Select value={form.calidad || "media"} onChange={cambiar("calidad")}>
                  {CRM_PRIORIDADES.map((p) => <option key={p} value={p}>{p}</option>)}
                </Select>
              </Campo>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 mt-3">
              <Campo label="Problema / necesidad"><Textarea value={form.problema} onChange={cambiar("problema")} /></Campo>
              <Campo label="Descripción"><Textarea value={form.descripcion} onChange={cambiar("descripcion")} /></Campo>
            </div>
            <label className="flex items-start gap-2 mt-4 text-xs text-tinta">
              <input type="checkbox" checked={form.consentimiento} onChange={cambiar("consentimiento")} className="mt-0.5 accent-acento" />
              Autorización para tratar sus datos con fines de contacto comercial (Ley 1581 de 2012). No es obligatoria para registrar el lead.
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <Boton variant="ghost" type="button" onClick={() => setMostrarForm(false)}>Cancelar</Boton>
              <Boton disabled={guardando} type="submit">{guardando ? "Guardando…" : "Guardar lead"}</Boton>
            </div>
          </form>
        )}

        {filtrados.length === 0 ? (
          <Vacio texto="No hay leads con estos filtros." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-tinta-suave border-b border-borde">
                  <th className="py-2 pr-3">Contacto</th>
                  <th className="py-2 pr-3">Mensaje / interés</th>
                  <th className="py-2 pr-3">Servicio</th>
                  <th className="py-2 pr-3">Estado</th>
                  <th className="py-2 pr-3">Prioridad</th>
                  <th className="py-2 pr-3">Canal</th>
                  <th className="py-2">Creado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borde">
                {filtrados.map((l) => (
                  <tr key={l.id} className={`hover:bg-fondo cursor-pointer ${l.archivado ? "opacity-55" : ""}`} onClick={() => onAbrir(l.id)}>
                    <td className="py-2 pr-3">
                      <p className="font-semibold text-tinta">
                        {l.nombre}
                        {l.archivado && (
                          <span className="ml-2 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border bg-gray-500/15 text-tinta-suave border-borde-fuerte">
                            Archivado
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-tinta-suave">
                        {[l.empresa, l.email].filter(Boolean).join(" · ") || "—"}
                      </p>
                    </td>
                    <td className="py-2 pr-3 text-tinta-suave text-xs max-w-[260px]">
                      <p className="line-clamp-2" title={l.descripcion || l.problema || ""}>
                        {l.descripcion || l.problema || "—"}
                      </p>
                      {(l.tipoNegocio || l.etapaProyecto) && (
                        <p className="text-[11px] mt-0.5 truncate">
                          {[l.tipoNegocio, l.etapaProyecto].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </td>
                    <td className="py-2 pr-3 text-tinta-suave text-xs">{l.servicio || "—"}</td>
                    <td className="py-2 pr-3"><EstadoBadge estado={l.estado} label={etiquetaEstado(l.estado)} /></td>
                    <td className="py-2 pr-3"><PrioridadBadge prioridad={l.prioridad} /></td>
                    <td className="py-2 pr-3 text-xs text-tinta-suave">{l.canal || l.origen || "—"}</td>
                    <td className="py-2 text-xs text-tinta-suave">{fmtFecha(l.creadoEn)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Seccion>
    </div>
  );
}
