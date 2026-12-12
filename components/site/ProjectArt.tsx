import type { ProjectCategory } from "@/lib/types";

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

const HUES: Record<ProjectCategory, [number, number]> = {
  ai: [190, 265],
  "data-science": [205, 150],
  nlp: [265, 320],
  "computer-vision": [185, 230],
  web: [215, 190],
  embedded: [35, 160],
};

/** Deterministic generative cover used when a project has no uploaded image (never a fake screenshot). */
export function ProjectArt({ seed, category }: { seed: string; category?: ProjectCategory }) {
  const r = rng(hash(seed));
  const [h1, h2] = HUES[category ?? "ai"];
  const pts = Array.from({ length: 22 }, () => ({ x: 20 + r() * 560, y: 14 + r() * 212, r: 1.5 + r() * 3 }));
  const links: [number, number][] = [];
  pts.forEach((a, i) =>
    pts.forEach((b, j) => {
      if (j > i && Math.hypot(a.x - b.x, a.y - b.y) < 120) links.push([i, j]);
    }),
  );
  const id = `g${hash(seed)}`;
  return (
    <svg viewBox="0 0 600 240" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={`hsl(${h1} 85% 52%)`} stopOpacity="0.55" />
          <stop offset="1" stopColor={`hsl(${h2} 80% 50%)`} stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={`${id}b`} cx="0.75" cy="0.2" r="0.8">
          <stop offset="0" stopColor={`hsl(${h1} 90% 65%)`} stopOpacity="0.5" />
          <stop offset="1" stopColor="transparent" />
        </radialGradient>
      </defs>
      <rect width="600" height="240" fill={`url(#${id}a)`} />
      <rect width="600" height="240" fill={`url(#${id}b)`} />
      <g stroke="#fff" strokeOpacity="0.28" strokeWidth="1">
        {links.map(([i, j]) => (
          <line key={`${i}-${j}`} x1={pts[i].x} y1={pts[i].y} x2={pts[j].x} y2={pts[j].y} />
        ))}
      </g>
      <g fill="#fff">
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.r} fillOpacity="0.85" />
        ))}
      </g>
    </svg>
  );
}
