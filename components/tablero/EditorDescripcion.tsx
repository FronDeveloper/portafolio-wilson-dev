"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

/**
 * Editor enriquecido mínimo para la descripción de una tarjeta.
 *
 * Se guarda como Markdown compatible con `MarkdownLite` (`- ` para listas,
 * `**negrita**`, `` `código` ``), pero se edita como texto con formato real:
 * las listas muestran viñetas (no guiones) y Enter crea el siguiente punto
 * sin borrar los anteriores. El botón «Lista» añade una viñeta vacía lista
 * para escribir, sin texto de relleno.
 */

export interface EditorDescripcionHandle {
  focus: () => void;
  negrita: () => void;
  lista: () => void;
  codigo: () => void;
}

interface EditorDescripcionProps {
  valor: string;
  onChange: (markdown: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  placeholder?: string;
  ariaLabel?: string;
}

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inlineMdAHtml(texto: string): string {
  return texto
    .split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g)
    .map((parte) => {
      if (parte.startsWith("**") && parte.endsWith("**") && parte.length > 4) {
        return `<strong>${escaparHtml(parte.slice(2, -2))}</strong>`;
      }
      if (parte.startsWith("`") && parte.endsWith("`") && parte.length > 2) {
        return `<code>${escaparHtml(parte.slice(1, -1))}</code>`;
      }
      return escaparHtml(parte);
    })
    .join("");
}

/** Convierte el Markdown guardado en HTML editable (bloques + listas reales). */
export function markdownAHtml(md: string): string {
  if (!md || !md.trim()) return "";
  const lineas = md.replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  let enLista = false;
  const cerrarLista = () => {
    if (enLista) {
      html.push("</ul>");
      enLista = false;
    }
  };
  for (const linea of lineas) {
    const m = /^\s*[-*](?:\s+(.*))?$/.exec(linea);
    if (m) {
      if (!enLista) {
        html.push("<ul>");
        enLista = true;
      }
      const contenido = inlineMdAHtml((m[1] || "").trim());
      html.push(`<li>${contenido || "<br>"}</li>`);
      continue;
    }
    cerrarLista();
    if (!linea.trim()) html.push("<div><br></div>");
    else html.push(`<div>${inlineMdAHtml(linea)}</div>`);
  }
  cerrarLista();
  return html.join("");
}

function inlineHtmlAMd(nodo: Node): string {
  if (nodo.nodeType === 3) {
    return (nodo.textContent || "").replace(/\u00a0/g, " ").replace(/\u200B/g, "");
  }
  if (nodo.nodeType !== 1) return "";
  const el = nodo as HTMLElement;
  const tag = el.tagName;
  if (tag === "BR") return "\n";
  const dentro = Array.from(el.childNodes).map(inlineHtmlAMd).join("");
  if (tag === "STRONG" || tag === "B") {
    const t = dentro.trim();
    return t ? `**${t}**` : "";
  }
  if (tag === "CODE") {
    const t = dentro.replace(/\u200B/g, "");
    return t ? `\`${t}\`` : "";
  }
  return dentro;
}

/** Convierte el HTML editable de vuelta a Markdown seguro. */
export function htmlAMarkdown(root: HTMLElement): string {
  const lineas: string[] = [];
  let buffer = "";

  const volcar = () => {
    if (!buffer) return;
    for (const parte of buffer.split("\n")) {
      lineas.push(parte.replace(/[ \t]+$/g, "").replace(/^\u200B+/g, ""));
    }
    buffer = "";
  };

  const recorrer = (nodos: Node[]) => {
    for (const nodo of nodos) {
      if (nodo.nodeType === 3) {
        buffer += inlineHtmlAMd(nodo);
        continue;
      }
      if (nodo.nodeType !== 1) continue;
      const el = nodo as HTMLElement;
      const tag = el.tagName;
      if (tag === "UL" || tag === "OL") {
        volcar();
        for (const li of Array.from(el.children)) {
          if (li.tagName !== "LI") continue;
          const texto = inlineHtmlAMd(li)
            .replace(/\s*\n\s*/g, " ")
            .replace(/\u200B/g, "")
            .trim();
          if (texto) lineas.push(`- ${texto}`);
        }
        continue;
      }
      if (tag === "DIV" || tag === "P") {
        const tieneBloques = Array.from(el.children).some((h) =>
          ["UL", "OL", "DIV", "P"].includes(h.tagName)
        );
        if (tieneBloques) {
          volcar();
          recorrer(Array.from(el.childNodes));
          volcar();
          continue;
        }
        volcar();
        const contenido = Array.from(el.childNodes).map(inlineHtmlAMd).join("");
        for (const parte of contenido.split("\n")) {
          lineas.push(parte.replace(/[ \t]+$/g, "").replace(/^\u200B+/g, ""));
        }
        continue;
      }
      buffer += inlineHtmlAMd(el);
    }
  };

  recorrer(Array.from(root.childNodes));
  volcar();

  while (lineas.length && !lineas[0].trim()) lineas.shift();
  while (lineas.length && !lineas[lineas.length - 1].trim()) lineas.pop();
  return lineas.join("\n").replace(/\n{3,}/g, "\n\n").slice(0, 10000);
}

export const EditorDescripcion = forwardRef<
  EditorDescripcionHandle,
  EditorDescripcionProps
>(function EditorDescripcion(
  { valor, onChange, onFocus, onBlur, placeholder = "", ariaLabel = "Descripción de la tarjeta" },
  ref
) {
  const editorRef = useRef<HTMLDivElement>(null);
  const ultimoRef = useRef(valor);
  const [vacio, setVacio] = useState(!valor.trim());

  const actualizarVacio = (el: HTMLElement) => {
    setVacio(!el.textContent?.trim() && !el.querySelector("li"));
  };

  // Montaje: pinta el Markdown inicial una sola vez (luego el DOM es libre).
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    el.innerHTML = markdownAHtml(ultimoRef.current);
    actualizarVacio(el);
  }, []);

  // Sincroniza solo cambios externos (carga de otra tarjeta o rollback).
  useEffect(() => {
    const el = editorRef.current;
    if (!el || valor === ultimoRef.current) return;
    el.innerHTML = markdownAHtml(valor);
    ultimoRef.current = valor;
    actualizarVacio(el);
  }, [valor]);

  const emitir = () => {
    const el = editorRef.current;
    if (!el) return;
    const md = htmlAMarkdown(el);
    ultimoRef.current = md;
    actualizarVacio(el);
    onChange(md);
  };

  const enfocar = () => {
    const el = editorRef.current;
    if (!el) return null;
    el.focus();
    const sel = window.getSelection();
    if (sel) {
      const dentro =
        sel.rangeCount > 0 &&
        !!sel.anchorNode &&
        (sel.anchorNode === el || el.contains(sel.anchorNode));
      if (!dentro) {
        const rango = document.createRange();
        rango.selectNodeContents(el);
        rango.collapse(false);
        sel.removeAllRanges();
        sel.addRange(rango);
      }
    }
    return el;
  };

  useImperativeHandle(ref, () => ({
    focus: () => {
      enfocar();
    },
    negrita: () => {
      const el = enfocar();
      if (!el) return;
      try {
        document.execCommand("bold");
      } catch {
        // sin soporte execCommand
      }
      emitir();
    },
    lista: () => {
      const el = enfocar();
      if (!el) return;
      let ok = false;
      try {
        ok = document.execCommand("insertUnorderedList");
      } catch {
        ok = false;
      }
      if (!ok) {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const rango = sel.getRangeAt(0);
          const ul = document.createElement("ul");
          const li = document.createElement("li");
          li.appendChild(document.createElement("br"));
          ul.appendChild(li);
          rango.deleteContents();
          rango.insertNode(ul);
          const r2 = document.createRange();
          r2.setStart(li, 0);
          r2.collapse(true);
          sel.removeAllRanges();
          sel.addRange(r2);
        }
      }
      emitir();
    },
    codigo: () => {
      const el = enfocar();
      if (!el) return;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const rango = sel.getRangeAt(0);
      const code = document.createElement("code");
      if (rango.collapsed) {
        code.textContent = "\u200B";
      } else {
        code.appendChild(rango.extractContents());
      }
      rango.insertNode(code);
      const r2 = document.createRange();
      r2.selectNodeContents(code);
      sel.removeAllRanges();
      sel.addRange(r2);
      emitir();
    },
  }));

  return (
    <div className="relative">
      {vacio && (
        <p className="pointer-events-none absolute left-3 right-3 top-2 text-xs italic leading-relaxed text-tinta-suave">
          {placeholder}
        </p>
      )}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={ariaLabel}
        onInput={emitir}
        onFocus={onFocus}
        onBlur={onBlur}
        className="editor-descripcion min-h-[140px] w-full rounded-b-xl bg-fondo px-3 py-2 text-xs leading-relaxed text-tinta focus:outline-none"
      />
    </div>
  );
});
