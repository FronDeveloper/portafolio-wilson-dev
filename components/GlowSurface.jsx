"use client";

import { useRef } from "react";
import { movimientoPermitido } from "@/lib/motion";

/**
 * Superficie con un destello tenue que sigue al cursor.
 * Se usa en las tarjetas navy (CTA final y footer) y en la banda clara.
 * Solo ratón/trackpad; se anula en táctil y prefers-reduced-motion.
 */
export default function GlowSurface({
  children,
  className = "",
  tone = "navy",
  as: Tag = "div",
  ...rest
}) {
  const ref = useRef(null);

  const handleMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    if (!movimientoPermitido()) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    el.style.setProperty("--gx", `${(e.clientX - rect.left).toFixed(0)}px`);
    el.style.setProperty("--gy", `${(e.clientY - rect.top).toFixed(0)}px`);
    if (el.dataset.spot !== "on") el.dataset.spot = "on";
  };

  const handleLeave = () => {
    const el = ref.current;
    if (el) el.dataset.spot = "off";
  };

  return (
    <Tag
      ref={ref}
      className={`glow-surface glow-surface--${tone} ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onPointerCancel={handleLeave}
      {...rest}
    >
      {children}
    </Tag>
  );
}
