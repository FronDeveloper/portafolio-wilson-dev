"use client";

import { useRef } from "react";
import { movimientoPermitido } from "@/lib/motion";

/**
 * Envoltorio magnético: acerca levemente el botón al cursor.
 * Solo con ratón/trackpad; en táctil o con prefers-reduced-motion no se mueve.
 */
export default function Magnetic({
  children,
  strength = 0.22,
  max = 8,
  className = "",
}) {
  const ref = useRef(null);

  const handleMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    if (!movimientoPermitido()) return;
    const rect = el.getBoundingClientRect();
    const clamp = (v) => Math.max(-max, Math.min(max, v));
    const dx = clamp((e.clientX - (rect.left + rect.width / 2)) * strength);
    const dy = clamp((e.clientY - (rect.top + rect.height / 2)) * strength);
    el.dataset.active = "true";
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.dataset.active = "false";
    el.style.transform = "";
  };

  return (
    <span
      ref={ref}
      className={`magnetic ${className || "inline-block"}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onPointerCancel={handleLeave}
    >
      {children}
    </span>
  );
}
