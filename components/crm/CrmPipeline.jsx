"use client";

import { CRM_ESTADOS, etiquetaEstado } from "@/lib/crm-shared";
import { Boton, PrioridadBadge, Seccion, Select, Vacio } from "./ui";

export default function CrmPipeline({ leads, onAbrir, onCambiar, notify }) {
  return (
    <Seccion titulo={`Pipeline comercial (${leads.length} leads)`}>
      <p className="text-xs text-tinta-suave mb-4">
        Estado comercial y prioridad son conceptos distintos. Cambia el estado aquí o en la ficha del lead.
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        {CRM_ESTADOS.map((e) => {
          const items = leads.filter((l) => l.estado === e.id);
          return (
            <div key={e.id} className="bg-fondo border border-borde rounded-lg p-3 min-h-[120px]">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-semibold text-tinta">{e.label}</h4>
                <span className="text-[11px] text-tinta-suave bg-superficie border border-borde rounded-full px-2">
                  {items.length}
                </span>
              </div>
              {items.length === 0 ? (
                <p className="text-[11px] text-tinta-suave">Sin leads</p>
              ) : (
                <div className="space-y-2">
                  {items.map((l) => (
                    <div key={l.id} className="bg-superficie border border-borde rounded-lg p-2">
                      <button
                        onClick={() => onAbrir(l.id)}
                        className="text-sm font-semibold text-tinta hover:text-acento text-left"
                      >
                        {l.nombre}
                      </button>
                      <p className="text-[11px] text-tinta-suave truncate">{l.empresa || l.servicio || "—"}</p>
                      <div className="flex items-center justify-between gap-1 mt-2">
                        <PrioridadBadge prioridad={l.prioridad} />
                        <Select
                          value={l.estado}
                          onChange={async (ev) => {
                            await onCambiar(l.id, ev.target.value);
                            notify(`Estado actualizado a ${etiquetaEstado(ev.target.value)}`);
                          }}
                          className="text-[11px] py-1 px-2 max-w-[110px]"
                          aria-label={`Cambiar estado de ${l.nombre}`}
                        >
                          {CRM_ESTADOS.map((op) => (
                            <option key={op.id} value={op.id}>{op.label}</option>
                          ))}
                        </Select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {leads.length === 0 && <div className="mt-4"><Vacio texto="Registra leads para ver el pipeline." /></div>}
      <div className="mt-4 flex justify-end">
        <Boton variant="ghost" onClick={() => notify("Tip: abre un lead para registrar interacciones y próximas acciones")}>
          ¿Qué sigue?
        </Boton>
      </div>
    </Seccion>
  );
}
