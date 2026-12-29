"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Preferencia de movimiento del visitante.
 *
 * Por defecto se respeta `prefers-reduced-motion`: si el sistema pide menos
 * movimiento, las animaciones quedan apagadas. Algunas personas (o equipos con
 * "Efectos de animación" desactivado en Windows) quieren verlas igualmente, así
 * que el pie ofrece un interruptor explícito que guarda la decisión en
 * localStorage y marca <html data-motion="on">.
 */

const CLAVE = "indexxel-motion";
export const EVENTO_MOVIMIENTO = "indexxel-motion-change";

export function motionOptado(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(CLAVE) === "on";
  } catch {
    return false;
  }
}

export function sistemaPideMenosMovimiento(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** ¿Se permite animar? El sistema manda, salvo que la persona active el interruptor. */
export function movimientoPermitido(): boolean {
  if (typeof window === "undefined") return true;
  return !sistemaPideMenosMovimiento() || motionOptado();
}

export function aplicarPreferenciaMovimiento(activar: boolean) {
  if (typeof window === "undefined") return;
  try {
    if (activar) window.localStorage.setItem(CLAVE, "on");
    else window.localStorage.removeItem(CLAVE);
  } catch {
    // Sin almacenamiento disponible: la preferencia dura solo esta página.
  }
  if (activar) document.documentElement.dataset.motion = "on";
  else delete document.documentElement.dataset.motion;
  window.dispatchEvent(new Event(EVENTO_MOVIMIENTO));
}

export function useMovimientoOptado(): boolean {
  const [optado, setOptado] = useState(false);

  useEffect(() => {
    const sync = () => {
      const on = motionOptado();
      if (on) document.documentElement.dataset.motion = "on";
      else delete document.documentElement.dataset.motion;
      setOptado(on);
    };
    sync();
    window.addEventListener(EVENTO_MOVIMIENTO, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENTO_MOVIMIENTO, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return optado;
}

/** `true` si se deben mostrar animaciones (sistema sin reducir o interruptor activo). */
export function useMovimientoPermitido(): boolean {
  const reduceSistema = useReducedMotion();
  const optado = useMovimientoOptado();
  return !reduceSistema || optado;
}
