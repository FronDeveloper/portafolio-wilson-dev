"use client";

import { Seccion, Vacio } from "./ui";

function resumen(leads, fn) {
  const mapa = new Map();
  leads.forEach((l) => {
    const valor = fn(l);
    if (valor) mapa.set(valor, (mapa.get(valor) || 0) + 1);
  });
  return [...mapa.entries()].sort((a, b) => b[1] - a[1]);
}

function Tabla({ titulo, filas }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-tinta mb-2">{titulo}</h4>
      {filas.length === 0 ? (
        <p className="text-xs text-tinta-suave">Sin datos</p>
      ) : (
        <table className="w-full text-sm">
          <tbody className="divide-y divide-borde">
            {filas.slice(0, 12).map(([nombre, total]) => (
              <tr key={nombre}>
                <td className="py-1.5 text-tinta">{nombre}</td>
                <td className="py-1.5 text-right text-tinta-suave">{total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default function CrmSources({ leads }) {
  return (
    <Seccion titulo="Origen y campañas">
      <p className="text-xs text-tinta-suave mb-5">
        Se conserva el origen original del lead aunque vuelva a contactar por otro canal. Los datos UTM
        llegan desde los formularios de la web cuando la visita viene de una campaña.
      </p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Tabla titulo="Canal / fuente" filas={resumen(leads, (l) => l.canal || l.origen)} />
        <Tabla titulo="Campaña" filas={resumen(leads, (l) => l.campania)} />
        <Tabla titulo="Anuncio o grupo" filas={resumen(leads, (l) => l.anuncio)} />
        <Tabla titulo="UTM source" filas={resumen(leads, (l) => l.utm?.utm_source)} />
        <Tabla titulo="UTM campaign" filas={resumen(leads, (l) => l.utm?.utm_campaign)} />
        <Tabla titulo="Landing de origen" filas={resumen(leads, (l) => l.landing || l.paginaEntrada)} />
        <Tabla titulo="Referido por" filas={resumen(leads, (l) => l.referencia)} />
      </div>
      {leads.length === 0 && <div className="mt-5"><Vacio texto="Aún no hay leads para analizar el origen." /></div>}
    </Seccion>
  );
}
