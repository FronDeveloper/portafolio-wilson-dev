"use client";

import React from "react";

/**
 * Renderizador Markdown mínimo y seguro (sin dangerouslySetInnerHTML).
 * Soporta: **negrita**, `código`, @menciones, listas con "- " o "* " y
 * saltos de línea. Todo lo demás se muestra como texto plano.
 * `compacto` reduce tipografía y espaciado para las tarjetas del tablero.
 */

function inline(texto: string, prefijo: string): React.ReactNode[] {
  const nodos: React.ReactNode[] = [];
  const regex = /(\*\*[^*\n]+\*\*|`[^`\n]+`|@[\wÁÉÍÓÚÜÑáéíóúüñ.-]+)/g;
  let ultimo = 0;
  let i = 0;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(texto))) {
    if (m.index > ultimo) nodos.push(texto.slice(ultimo, m.index));
    const token = m[0];
    if (token.startsWith("**")) {
      nodos.push(<strong key={`${prefijo}-b${i++}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("`")) {
      nodos.push(
        <code
          key={`${prefijo}-c${i++}`}
          className="px-1 py-0.5 rounded bg-tinta/10 font-mono text-[0.9em]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      nodos.push(
        <span key={`${prefijo}-m${i++}`} className="text-acento font-medium">
          {token}
        </span>
      );
    }
    ultimo = m.index + token.length;
  }
  if (ultimo < texto.length) nodos.push(texto.slice(ultimo));
  return nodos;
}

export function MarkdownLite({
  texto,
  className = "",
  compacto = false,
}: {
  texto: string;
  className?: string;
  compacto?: boolean;
}) {
  const lineas = (texto || "").replace(/\r\n/g, "\n").split("\n");
  const bloques: React.ReactNode[] = [];
  let lista: string[] = [];
  let parrafo: string[] = [];
  let clave = 0;

  const cerrarLista = () => {
    if (!lista.length) return;
    bloques.push(
      <ul
        key={`ul-${clave++}`}
        className={
          compacto
            ? "list-disc space-y-0.5 pl-4 marker:text-tinta-suave"
            : "list-disc space-y-0.5 pl-5"
        }
      >
        {lista.map((item, idx) => (
          <li key={idx}>{inline(item, `l${clave}-${idx}`)}</li>
        ))}
      </ul>
    );
    lista = [];
  };
  const cerrarParrafo = () => {
    if (!parrafo.length) return;
    const textoParrafo = parrafo.join("\n");
    bloques.push(
      <p key={`p-${clave++}`} className="whitespace-pre-wrap break-words">
        {inline(textoParrafo, `p${clave}`)}
      </p>
    );
    parrafo = [];
  };

  for (const linea of lineas) {
    const itemLista = linea.match(/^\s*[-*](?:\s+(.*))?$/);
    if (itemLista) {
      cerrarParrafo();
      lista.push((itemLista[1] || "").trim());
      continue;
    }
    if (!linea.trim()) {
      cerrarLista();
      cerrarParrafo();
      continue;
    }
    cerrarLista();
    parrafo.push(linea);
  }
  cerrarLista();
  cerrarParrafo();

  if (!bloques.length) {
    return (
      <p
        className={`text-tinta-suave italic ${
          compacto ? "text-[11px]" : "text-xs"
        } ${className}`}
      >
        Sin descripción.
      </p>
    );
  }
  return (
    <div
      className={`${
        compacto
          ? "space-y-1 text-[11px] leading-snug text-tinta-suave"
          : "space-y-2 text-xs leading-relaxed text-tinta"
      } ${className}`}
    >
      {bloques}
    </div>
  );
}
