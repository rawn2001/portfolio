"use client";
import type { ReactNode, PointerEvent } from "react";

/** Card whose glow follows the pointer (CSS custom properties, no re-render). */
export function Spotlight({ children, className }: { children: ReactNode; className?: string }) {
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  }
  return (
    <div className={`spot ${className ?? ""}`} onPointerMove={onMove}>
      {children}
    </div>
  );
}
