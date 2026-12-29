import type { Look } from "@/lib/theme";

/**
 * The art styles' menu icons (2026-12-29 Eric: open-source ones to match):
 * brush, triangle-square-circle and palette from Tabler Icons, gamepad from
 * Pixelarticons, both MIT, paths as published (public/looks/README.md).
 */
const LINES: Record<Exclude<Look, "pixel">, string[]> = {
  ink: ["M3 21v-4a4 4 0 1 1 4 4h-4", "M21 3a16 16 0 0 0 -12.8 10.2", "M21 3a16 16 0 0 1 -10.2 12.8", "M10.6 9a9 9 0 0 1 4.4 4.4"],
  bauhaus: ["M12 3l-4 7h8l-4 -7", "M14 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0", "M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4"],
  gogh: ["M12 21a9 9 0 0 1 0 -18c4.97 0 9 3.582 9 8c0 1.06 -.474 2.078 -1.318 2.828c-.844 .75 -1.989 1.172 -3.182 1.172h-2.5a2 2 0 0 0 -1 3.75a1.3 1.3 0 0 1 -1 2.25", "M7.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "M11.5 7.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "M15.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"],
};
const GAMEPAD = "M4 4h16v2H4zm0 14h16v2H4zM2 6h2v12H2zm18 0h2v12h-2zM8 9h2v6H8zM6 11h6v2H6zm8-2h2v2h-2zm2 4h2v2h-2z";

export function LookIcon({ look, className }: { look: Look; className?: string }) {
  if (look === "pixel") return <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={GAMEPAD} /></svg>;
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {LINES[look].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
