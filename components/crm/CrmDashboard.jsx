"use client";

import { Kpi, Seccion, EstadoBadge, Barra, Vacio, fmtFecha, estadoTarea, Boton } from "./ui";
import { etiquetaEstado, CRM_ESTADOS } from "@/lib/crm-shared";

export default function CrmDashboard({ dashboard, onAbrirLead, onNuevoLead, onCompletar, onIr }) {
  if (!dashboard) return <Vacio texto="Sin datos del CRM. Configura DATABASE_URL para comenzar." />;
  const maxFunnel = Math.max(1, ...dashboard.funnel.map((f) => f.total));
  const hoy = dashboard.tareasHoy;

  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Kpi label="Leads recibidos hoy" value={dashboard.leadsHoy} hint="Desde medianoche (Bogotá)" />
        <Kpi label="Leads en 7 días" value={dashboard.leadsSemana} />
        <Kpi
          label="Sin respuesta"
          value={dashboard.sinRespuesta}
          hint="Nuevos o pendientes sin interacción"
          tono={dashboard.sinRespuesta > 0 ? "alerta" : "bueno"}
        />
        <Kpi
          label="Seguimientos pendientes"
          value={dashboard.tareasPendientes}
          hint="Próximos 7 días"
          tono={dashboard.tareasPendientes > 0 ? "alerta" : "normal"}
        />
        <Kpi label="Propuestas pendientes" value={dashboard.propuestasPendientes} />
        <Kpi
          label="Valor estimado"
          value={`$ ${dashboard.valorEstimado.toLocaleString("es-CO")}`}
          hint="Oportunidades abiertas"
          tono="bueno"
        />
        <Kpi
          label="Lead → cliente"
          value={`${dashboard.conversion}%`}
          hint={`${dashboard.ganados} ganados de ${dashboard.totalLeads} leads`}
          tono="bueno"
        />
        <Kpi label="Clientes ganados" value={dashboard.ganados} hint={`${dashboard.perdidos} perdidos`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <Seccion titulo="Tareas pendientes para hoy" accion={
          <Boton variant="ghost" onClick={() => onIr("tareas")}>Ver todas</Boton>
        }>
          {hoy.length === 0 ? (
            <Vacio texto="No hay tareas vencidas ni para hoy. ¡Todo al día!" />
          ) : (
            <div className="space-y-2">
              {hoy.map((t) => {
                const e = estadoTarea(t.fechaHora);
                return (
                  <div key={t.id} className="flex items-start gap-3 bg-fondo border border-borde rounded-lg p-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => onAbrirLead(t.leadId)}
                          className="font-semibold text-tinta hover:text-acento text-sm"
                        >
                          {t.leadNombre || "Lead"}
                        </button>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                          e === "vencida"
                            ? "bg-red-500/15 text-red-700 border-red-200"
                            : "bg-amber-500/15 text-amber-700 border-amber-200"
                        }`}>
                          {e === "vencida" ? "Vencida" : "Hoy"}
                        </span>
                      </div>
                      <p className="text-xs text-tinta-suave mt-0.5">{t.titulo || t.descripcion}</p>
                      <p className="text-[11px] text-tinta-suave">{fmtFecha(t.fechaHora, true)}</p>
                    </div>
                    <Boton variant="success" onClick={() => onCompletar(t.id)}>Hecha</Boton>
                  </div>
                );
              })}
            </div>
          )}
        </Seccion>

        <Seccion titulo="Embudo comercial">
          <div className="space-y-3">
            {dashboard.funnel.map((f) => (
              <div key={f.estado}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-tinta">{f.label}</span>
                  <span className="text-tinta-suave">{f.total}</span>
                </div>
                <Barra value={f.total} max={maxFunnel} />
              </div>
            ))}
          </div>
          <p className="text-[11px] text-tinta-suave mt-4">
            Los estados son independientes de la prioridad: un lead puede estar en negociación y ser prioridad alta.
          </p>
        </Seccion>

        <Seccion titulo="Servicios más solicitados">
          {dashboard.servicios.length === 0 ? (
            <Vacio texto="Aún no hay servicios registrados en los leads." />
          ) : (
            <div className="space-y-2">
              {dashboard.servicios.map((s) => (
                <div key={s.nombre} className="flex justify-between text-sm">
                  <span className="text-tinta">{s.nombre}</span>
                  <span className="text-tinta-suave">{s.total}</span>
                </div>
              ))}
            </div>
          )}
        </Seccion>

        <Seccion titulo="Canales que generan oportunidades">
          {dashboard.canales.length === 0 ? (
            <Vacio texto="Aún no hay canales registrados." />
          ) : (
            <div className="space-y-2">
              {dashboard.canales.map((c) => (
                <div key={c.nombre} className="flex justify-between text-sm">
                  <span className="text-tinta">{c.nombre}</span>
                  <span className="text-tinta-suave">{c.total}</span>
                </div>
              ))}
            </div>
          )}
        </Seccion>
      </div>

      <Seccion titulo="Actividad reciente" accion={
        <Boton variant="ghost" onClick={onNuevoLead}>+ Nuevo lead</Boton>
      }>
        {dashboard.actividad.length === 0 ? (
          <Vacio texto="Todavía no hay interacciones registradas." />
        ) : (
          <ul className="divide-y divide-borde">
            {dashboard.actividad.map((a) => (
              <li key={a.id} className="py-2 flex justify-between gap-3 text-sm">
                <button onClick={() => onAbrirLead(a.leadId)} className="text-acento hover:underline text-left">
                  {a.leadNombre}
                </button>
                <span className="text-tinta-suave text-xs flex-1 truncate">{a.descripcion}</span>
                <span className="text-tinta-suave text-xs whitespace-nowrap">{fmtFecha(a.fechaHora, true)}</span>
              </li>
            ))}
          </ul>
        )}
      </Seccion>

      {dashboard.proximasTareas.length > 0 && (
        <Seccion titulo="Próximos seguimientos">
          <ul className="space-y-2">
            {dashboard.proximasTareas.map((t) => (
              <li key={t.id} className="flex justify-between text-sm bg-fondo border border-borde rounded-lg px-3 py-2">
                <button onClick={() => onAbrirLead(t.leadId)} className="text-tinta font-medium hover:text-acento">
                  {t.leadNombre}
                </button>
                <span className="text-tinta-suave text-xs">{t.titulo} · {fmtFecha(t.fechaHora, true)}</span>
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      <p className="text-[11px] text-tinta-suave mt-6">
        Estados disponibles: {CRM_ESTADOS.map((e) => etiquetaEstado(e.id)).join(" · ")}.
      </p>
    </div>
  );
}
