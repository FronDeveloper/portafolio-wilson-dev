"use client";

import { useRef } from "react";

/**
 * Tarjeta con anillo de luz que sigue al cursor e inclinación 3D muy suave.
 * Solo actúa con ratón/trackpad; en táctil o con prefers-reduced-motion
 * se comporta como una tarjeta normal (ver reglas en globals.css).
 */
export default function SpotlightCard({
  children,
  className = "",
  maxTilt = 2.5,
  as: Tag = "div",
  ...rest
}) {
  const ref = useRef(null);

  const handleMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--mx", `${x.toFixed(0)}px`);
    el.style.setProperty("--my", `${y.toFixed(0)}px`);

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && maxTilt > 0) {
      const rx = (y / rect.height - 0.5) * -2 * maxTilt;
      const ry = (x / rect.width - 0.5) * 2 * maxTilt;
      el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    }
    if (el.dataset.spot !== "on") el.dataset.spot = "on";
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.dataset.spot = "off";
    el.style.removeProperty("--rx");
    el.style.removeProperty("--ry");
  };

  return (
    <Tag
      ref={ref}
      className={`spotlight-card ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onPointerCancel={handleLeave}
      {...rest}
    >
      {children}
    </Tag>
  );
}
