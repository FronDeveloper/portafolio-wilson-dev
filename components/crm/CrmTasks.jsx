"use client";

import { useState } from "react";
import { etiquetaTarea } from "@/lib/crm-shared";
import { Boton, Seccion, Vacio, estadoTarea, fmtFecha } from "./ui";

export default function CrmTasks({ tareas, onAbrir, onCompletar }) {
  const [filtro, setFiltro] = useState("todas");
  const visibles = tareas.filter((t) => filtro === "todas" || estadoTarea(t.fechaHora) === filtro);

  return (
    <Seccion titulo={`Seguimientos pendientes (${tareas.length})`}>
      <div className="flex gap-2 flex-wrap mb-4">
        {[
          ["todas", "Todas"], ["vencida", "Vencidas"], ["hoy", "Hoy"], ["proxima", "Próximas"],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setFiltro(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              filtro === id
                ? "bg-acento text-white border-acento"
                : "border-borde text-tinta-suave hover:border-acento hover:text-acento"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {visibles.length === 0 ? (
        <Vacio texto="No hay seguimientos en este grupo." />
      ) : (
        <ul className="divide-y divide-borde">
          {visibles.map((t) => {
            const e = estadoTarea(t.fechaHora);
            return (
              <li key={t.id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <button
                    onClick={() => onAbrir(t.leadId)}
                    className="font-semibold text-tinta hover:text-acento text-sm"
                  >
                    {t.leadNombre || "Lead"}
                  </button>
                  <p className="text-xs text-tinta-suave">{t.titulo || etiquetaTarea(t.tipo)}</p>
                  <p className="text-[11px] text-tinta-suave">{fmtFecha(t.fechaHora, true)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                    e === "vencida"
                      ? "bg-red-500/15 text-red-700 border-red-200"
                      : e === "hoy"
                      ? "bg-amber-500/15 text-amber-700 border-amber-200"
                      : "bg-sky-500/15 text-sky-700 border-sky-200"
                  }`}>
                    {e === "vencida" ? "Vencida" : e === "hoy" ? "Hoy" : "Próxima"}
                  </span>
                  <Boton variant="ghost" onClick={() => onCompletar(t.id)}>Marcar hecha</Boton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Seccion>
  );
}
