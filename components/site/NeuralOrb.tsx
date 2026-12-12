"use client";
import { useEffect, useRef } from "react";

interface P3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Hero visual: a slowly rotating 3D sphere of connected nodes (a stylised neural network) with light
 * pulses travelling along the links. Reacts to the pointer. The portrait sits in the middle.
 */
export function NeuralOrb({ photo, alt }: { photo: string; alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = 110;
    const pts: P3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r });
    }
    // each node linked to its 3 nearest neighbours
    const edges: [number, number][] = [];
    const seen = new Set<string>();
    for (let i = 0; i < N; i++) {
      const d = pts
        .map((p, j) => ({ j, d: (p.x - pts[i].x) ** 2 + (p.y - pts[i].y) ** 2 + (p.z - pts[i].z) ** 2 }))
        .filter((o) => o.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 3);
      for (const { j } of d) {
        const k = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(k)) {
          seen.add(k);
          edges.push([i, j]);
        }
      }
    }
    const pulses = Array.from({ length: 9 }, () => ({
      e: Math.floor(Math.random() * edges.length),
      t: Math.random(),
      s: 0.004 + Math.random() * 0.006,
    }));

    let size = 0;
    let rot = 0;
    let tiltX = 0.35;
    let tiltXTarget = 0.35;
    let spin = 0.0035;
    let raf = 0;
    let running = true;
    let visible = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      size = rect.width;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const colors = () => {
      const cs = getComputedStyle(document.documentElement);
      return {
        a: cs.getPropertyValue("--net-dot").trim() || "34 211 238",
        b: cs.getPropertyValue("--net-line").trim() || "139 92 246",
      };
    };
    let col = colors();

    function project(p: P3) {
      const cy = Math.cos(rot);
      const sy = Math.sin(rot);
      const x = p.x * cy + p.z * sy;
      let z = -p.x * sy + p.z * cy;
      const cx = Math.cos(tiltX);
      const sx = Math.sin(tiltX);
      const y = p.y * cx - z * sx;
      z = p.y * sx + z * cx;
      const persp = 2.6 / (2.6 - z * 0.9);
      const R = size * 0.46;
      return { x: size / 2 + x * R * persp, y: size / 2 + y * R * persp, z, s: persp };
    }

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      const proj = pts.map(project);
      for (const [i, j] of edges) {
        const a = proj[i];
        const b = proj[j];
        const depth = (a.z + b.z) / 2; // -1 back … 1 front
        const alpha = 0.06 + 0.3 * ((depth + 1) / 2);
        ctx.strokeStyle = `rgb(${col.b} / ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (const pl of pulses) {
        const [i, j] = edges[pl.e];
        const a = proj[i];
        const b = proj[j];
        const x = a.x + (b.x - a.x) * pl.t;
        const y = a.y + (b.y - a.y) * pl.t;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
        g.addColorStop(0, `rgb(${col.a} / 0.95)`);
        g.addColorStop(1, `rgb(${col.a} / 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fill();
        if (!reduce) {
          pl.t += pl.s;
          if (pl.t >= 1) {
            pl.t = 0;
            pl.e = Math.floor(Math.random() * edges.length);
          }
        }
      }
      for (const p of proj) {
        const alpha = 0.25 + 0.75 * ((p.z + 1) / 2);
        ctx.fillStyle = `rgb(${col.a} / ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.2 + 1.6 * p.s * ((p.z + 1.2) / 2.2), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = () => {
      if (!running) return;
      if (visible && !reduce) {
        rot += spin;
        tiltX += (tiltXTarget - tiltX) * 0.04;
        spin += (0.0035 - spin) * 0.03;
        draw();
      }
      raf = requestAnimationFrame(loop);
    };

    const onPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const ny = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      const nx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      tiltXTarget = 0.35 + Math.max(-0.5, Math.min(0.5, ny)) * 0.6;
      spin = 0.0035 + Math.max(-0.5, Math.min(0.5, nx)) * 0.01;
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    const themeObs = new MutationObserver(() => {
      col = colors();
      if (reduce) draw();
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const onVis = () => {
      const was = running;
      running = !document.hidden;
      if (running && !was) raf = requestAnimationFrame(loop);
    };
    resize();
    draw();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(loop);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      themeObs.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
      <div
        aria-hidden
        className="absolute inset-[18%] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent-2) 45%, transparent), transparent 70%)" }}
      />
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-[29%] overflow-hidden rounded-full border border-line shadow-[0_0_0_6px_var(--accent-soft),var(--shadow)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt={alt} className="h-full w-full object-cover object-[50%_18%]" fetchPriority="high" />
        <div
          aria-hidden
          className="absolute inset-0 rounded-full"
          style={{ background: "linear-gradient(150deg, color-mix(in srgb, var(--accent) 16%, transparent), transparent 55%, color-mix(in srgb, var(--accent-2) 22%, transparent))" }}
        />
      </div>
    </div>
  );
}
