"use client";

import { useEffect, useRef } from "react";

const CELL = 9; // px, flakes hop between cells of this grid
const AREA_PER_FLAKE = 6000; // px² of screen per flake, higher = lighter snow
const TICK = 100; // ms
const SNOW_MONTHS = [11, 0, 1]; // Dec, Jan, Feb

type Flake = { col: number; row: number; big: boolean; every: number; next: number };

/** Light pixel-style snow over the whole site. Never blocks clicks. */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !SNOW_MONTHS.includes(new Date().getMonth())) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let flakes: Flake[] = [];
    let cols = 0;
    let rows = 0;

    const makeFlake = (): Flake => {
      const big = Math.random() < 0.22;
      const every = (big ? 500 : 800) + Math.random() * 900;
      return {
        col: Math.floor(Math.random() * cols),
        row: Math.floor(Math.random() * rows),
        big,
        every,
        next: performance.now() + Math.random() * every,
      };
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      if (reducedMotion.matches) return;
      for (const f of flakes) {
        ctx.fillStyle = f.big ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.32)";
        ctx.beginPath();
        ctx.arc((f.col + 0.5) * CELL, (f.row + 0.5) * CELL, f.big ? 2.5 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL);
      rows = Math.ceil(h / CELL);
      const count = Math.round((w * h) / AREA_PER_FLAKE);
      flakes = flakes.filter((f) => f.col < cols && f.row < rows).slice(0, count);
      while (flakes.length < count) flakes.push(makeFlake());
      draw();
    };

    const tick = () => {
      if (document.hidden || reducedMotion.matches) return;
      const now = performance.now();
      let moved = false;
      for (const f of flakes) {
        if (now < f.next) continue;
        f.next = now + f.every;
        f.row += 1;
        if (Math.random() < 0.12) {
          f.col = (f.col + (Math.random() < 0.5 ? -1 : 1) + cols) % cols;
        }
        if (f.row >= rows) {
          f.row = 0;
          f.col = Math.floor(Math.random() * cols);
        }
        moved = true;
      }
      if (moved) draw();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    reducedMotion.addEventListener("change", draw);
    const timer = window.setInterval(tick, TICK);

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", draw);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-40 h-lvh w-full print:hidden"
    />
  );
}
