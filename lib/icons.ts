import "server-only";
import * as si from "simple-icons";

export interface BrandIcon {
  path: string;
  hex: string;
}

/** Resolves a simple-icons slug ("python", "nextdotjs"…) to its SVG path. Unknown slugs return null (no broken icon). */
export function brandIcon(slug: string | null | undefined): BrandIcon | null {
  if (!slug) return null;
  const key = `si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
  const icon = (si as unknown as Record<string, { path: string; hex: string } | undefined>)[key];
  return icon ? { path: icon.path, hex: icon.hex } : null;
}
