import { siGithub } from "simple-icons";

type P = { size?: number; className?: string };

export function GithubIcon({ size = 20, className }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden className={className}>
      <path d={siGithub.path} />
    </svg>
  );
}

/** Simple "in" mark drawn from basic shapes. */
export function LinkedinIcon({ size = 20, className }: P) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="3" y="3" width="18" height="18" rx="3.5" />
      <path d="M8 10.5V16" />
      <circle cx="8" cy="7.9" r="0.6" fill="currentColor" />
      <path d="M12 16v-5.5M12 12.8c0-1.4 1-2.3 2.3-2.3 1.4 0 2.2.9 2.2 2.4V16" />
    </svg>
  );
}
