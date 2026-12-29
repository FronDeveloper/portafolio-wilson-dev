"use client";

import { useEffect, useRef } from "react";
import { EVENTO_MOVIMIENTO, movimientoPermitido } from "@/lib/motion";

/**
 * GridWorm — detalle interactivo del hero: un "gusano" que recorre la rejilla
 * de 44 px siguiendo al cursor y, cuando no hay ratón, un punto que vaga
 * suavemente por la mitad derecha del hero.
 *
 * Se dibuja en un único canvas (sin React state por frame), se pausa cuando
 * el hero sale de pantalla y se desactiva en táctil o prefers-reduced-motion.
 */
const CELL = 44;
const SEGMENTS = 10;

export default function GridWorm() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = canvas?.parentElement;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const canRun = () => movimientoPermitido() && pointerQuery.matches;

    let width = 0;
    let height = 0;
    let running = false;
    let inView = true;
    let pageVisible = !document.hidden;
    let pointerActive = false;
    let target = null;
    let head = null;
    let cell = null;
    let trail = [];
    let raf = 0;

    const toCell = (x, y) => ({
      x: Math.floor(x / CELL) * CELL + CELL / 2,
      y: Math.floor(y / CELL) * CELL + CELL / 2,
    });

    const resize = () => {
      const rect = hero.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!target) target = { x: width * 0.72, y: height * 0.42 };
      if (!head) {
        head = { ...target };
        cell = toCell(head.x, head.y);
      }
    };

    const idle = (t) => ({
      x: width * (0.7 + 0.12 * Math.sin(t / 2600)),
      y: height * (0.4 + 0.16 * Math.cos(t / 3100)),
    });

    const draw = (t) => {
      if (!inView || !pageVisible || !target || !head) return;
      ctx.clearRect(0, 0, width, height);
      if (!pointerActive) target = idle(t);

      head.x += (target.x - head.x) * 0.09;
      head.y += (target.y - head.y) * 0.09;

      const next = toCell(head.x, head.y);
      if (!cell || next.x !== cell.x || next.y !== cell.y) {
        cell = next;
        trail.unshift({ ...cell });
        if (trail.length > SEGMENTS) trail.pop();
      }

      // Cola: cuadraditos que se apagan y encogen progresivamente.
      for (let i = trail.length - 1; i >= 1; i--) {
        const p = trail[i];
        const k = 1 - i / SEGMENTS;
        const alpha = 0.05 + 0.2 * k;
        const size = 8 + 10 * k;
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(76, 159, 255, ${alpha})`
            : `rgba(139, 92, 246, ${alpha})`;
        ctx.beginPath();
        ctx.roundRect(p.x - size / 2, p.y - size / 2, size, size, 4);
        ctx.fill();
      }

      // Cabeza: un cuadrito con halo suave.
      if (cell) {
        ctx.shadowColor = "rgba(99, 102, 241, 0.55)";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "rgba(139, 92, 246, 0.5)";
        ctx.beginPath();
        ctx.roundRect(cell.x - 11, cell.y - 11, 22, 22, 6);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Punto que persigue el gusano (o sigue al cursor).
      ctx.fillStyle = "rgba(76, 159, 255, 0.65)";
      ctx.beginPath();
      ctx.arc(target.x, target.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(76, 159, 255, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(target.x, target.y, 8 + Math.sin(t / 320) * 2, 0, Math.PI * 2);
      ctx.stroke();
    };

    const tick = (t) => {
      if (!running) return;
      draw(t);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || !canRun()) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, width, height);
    };

    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      target = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      pointerActive = true;
    };
    const onLeave = () => {
      pointerActive = false;
    };
    const onPrefs = () => {
      if (canRun()) start();
      else stop();
    };
    const onVisibility = () => {
      pageVisible = !document.hidden;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(hero);
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (!inView) ctx.clearRect(0, 0, width, height);
      },
      { threshold: 0.01 }
    );
    io.observe(hero);
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    motionQuery.addEventListener("change", onPrefs);
    pointerQuery.addEventListener("change", onPrefs);
    window.addEventListener(EVENTO_MOVIMIENTO, onPrefs);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      motionQuery.removeEventListener("change", onPrefs);
      pointerQuery.removeEventListener("change", onPrefs);
      window.removeEventListener(EVENTO_MOVIMIENTO, onPrefs);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="hero-worm pointer-events-none absolute inset-0 z-[1] h-full w-full"
      aria-hidden="true"
    />
  );
}
