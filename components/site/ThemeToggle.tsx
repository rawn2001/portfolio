"use client";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => obs.disconnect();
}
const getTheme = () => document.documentElement.dataset.theme === "light";

export function ThemeToggle({ toDark, toLight }: { toDark: string; toLight: string }) {
  const isLight = useSyncExternalStore(subscribe, getTheme, () => false);
  function toggle() {
    const next = isLight ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  }
  const label = isLight ? toDark : toLight;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="glass grid h-10 w-10 place-items-center rounded-full transition hover:border-accent hover:text-accent"
    >
      {isLight ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
