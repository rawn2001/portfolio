"use client";
import { useEffect, useState } from "react";

/** Animated professional roles (typing effect). Static first role for reduced motion / no JS. */
export function TypedRoles({ roles }: { roles: string[] }) {
  const [text, setText] = useState(roles[0] ?? "");
  useEffect(() => {
    if (!roles.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ri = 0;
    let ci = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const current = roles[ri];
      let delay = deleting ? 35 : 75;
      if (!deleting) {
        ci++;
        if (ci >= current.length) {
          deleting = true;
          delay = 1500;
        }
      } else {
        ci--;
        if (ci <= 0) {
          deleting = false;
          ri = (ri + 1) % roles.length;
          delay = 300;
        }
      }
      setText(current.slice(0, Math.max(ci, 0)));
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 1800);
    return () => clearTimeout(timer);
  }, [roles]);

  return (
    <p className="font-mono text-base text-muted sm:text-lg" aria-label={roles.join(", ")}>
      <span className="text-accent">&gt; </span>
      <span aria-hidden>{text}</span>
      <span aria-hidden className="caret">▍</span>
    </p>
  );
}
