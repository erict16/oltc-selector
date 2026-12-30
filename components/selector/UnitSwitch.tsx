"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

/** Two units side by side under one key: click either, or take hold of the key and slide it over. */
export function UnitSwitch({ units, unit, onUnit }: { units: readonly string[]; unit: string; onUnit?: (unit: string) => void }) {
  const last = units.length - 1;
  const on = Math.max(0, units.indexOf(unit));
  /** Where the key is while it is held, 0 to last; null at rest. */
  const [held, setHeld] = useState<number | null>(null);
  const grip = useRef<{ x: number; step: number; moved: boolean; prev: number; time: number; speed: number } | null>(null);
  const at = held ?? on;

  const down = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.button !== 0) return;
    const step = (e.currentTarget.firstElementChild as HTMLElement).offsetWidth;
    grip.current = { x: e.clientX, step, moved: false, prev: e.clientX, time: e.timeStamp, speed: 0 };
  };
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    const g = grip.current;
    if (!g) return;
    // A press that shakes a little is still a click.
    if (!g.moved && Math.abs(e.clientX - g.x) < 4) return;
    if (!g.moved) { g.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
    g.speed = (e.clientX - g.prev) / Math.max(1, e.timeStamp - g.time);
    g.prev = e.clientX;
    g.time = e.timeStamp;
    setHeld(Math.max(0, Math.min(last, on + (e.clientX - g.x) / g.step)));
  };
  const up = (e: PointerEvent<HTMLSpanElement>) => {
    const g = grip.current;
    grip.current = null;
    if (!g?.moved) return;
    setHeld(null);
    if (e.type === "pointercancel") return;
    // A flick goes where it was thrown, a slow slide to the nearer side.
    const flick = Math.abs(g.speed) > 0.35 && e.timeStamp - g.time < 80 ? Math.sign(g.speed) * 0.5 : 0;
    const to = units[Math.max(0, Math.min(last, Math.round(at + flick)))]!;
    if (to !== unit) onUnit?.(to);
  };

  return (
    <span className="unit-switch" data-held={held != null || undefined} style={{ "--at": at, "--cells": units.length } as CSSProperties}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <span className="unit-key" aria-hidden />
      {units.map((u, i) => (
        <button key={u} type="button" className="unit-word" aria-pressed={u === unit} data-on={Math.round(at) === i || undefined}
          onClick={() => { if (u !== unit) onUnit?.(u); }}>{u}</button>
      ))}
    </span>
  );
}
