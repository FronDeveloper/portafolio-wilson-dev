"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { TEXTOS } from "@/lib/i18n";
import {
  aplicarPreferenciaMovimiento,
  useMovimientoOptado,
} from "@/lib/motion";

/**
 * Interruptor discreto para quienes tienen activado "reducir movimiento" en
 * su sistema (Windows con efectos de animación apagados, macOS, etc.). Por
 * defecto se respeta esa preferencia; si la persona quiere ver las
 * animaciones del sitio, puede activarlas aquí y la decisión se recuerda.
 * No se muestra si el sistema ya permite movimiento.
 */
export default function MotionToggle({ locale = "es" }) {
  const reduceSistema = useReducedMotion();
  const optado = useMovimientoOptado();
  const [montado, setMontado] = useState(false);
  const t = TEXTOS[locale].footer;

  useEffect(() => setMontado(true), []);

  // Esperar a la hidratación: en el servidor no se conoce la preferencia del
  // sistema y el botón no debe provocar un desajuste de HTML.
  if (!montado || !reduceSistema) return null;

  const activas = optado;

  return (
    <button
      type="button"
      aria-pressed={activas}
      onClick={() => aplicarPreferenciaMovimiento(!activas)}
      className="inline-flex items-center gap-1.5 hover:text-white transition"
    >
      <span aria-hidden="true" className="text-[10px] leading-none">
        {activas ? "❚❚" : "▶"}
      </span>
      {activas ? t.reducirMovimiento : t.activarAnimaciones}
    </button>
  );
}
