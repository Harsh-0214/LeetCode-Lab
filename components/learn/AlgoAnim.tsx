"use client";

import { useEffect, useMemo, useState } from "react";
import { ANIMS, type Frame, type Tone } from "@/lib/learn/anims";
import type { AnimName } from "@/lib/learn/types";

const FILL: Record<Tone | "none", string> = { none: "#1b1e28", hot: "#9d8cff", ok: "#5eead4", mark: "#ffd43b", bad: "#ff7a85", dim: "#14161d" };
const INK: Record<Tone | "none", string> = { none: "#eceef4", hot: "#0c0d12", ok: "#0c0d12", mark: "#0c0d12", bad: "#0c0d12", dim: "#565c70" };
const of = (t?: Tone) => t ?? "none";

/** Plays an algorithm step by step. Plays by itself once, and can be stepped by hand. */
export default function AlgoAnim({ name }: { name: AnimName }) {
  const frames = useMemo(() => ANIMS[name](), [name]);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(() => typeof matchMedia === "undefined" || !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const last = frames.length - 1;
  const running = playing && i < last;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setI((x) => x + 1), 1700);
    return () => clearTimeout(t);
  }, [running, i]);

  const go = (n: number) => { setPlaying(false); setI(Math.max(0, Math.min(last, n))); };
  const f = frames[i];
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="viz grid min-h-44 place-items-center px-3 py-5 sm:px-6"><Picture f={f} /></div>
      <figcaption className="border-t border-line bg-panel2 px-4 py-3">
        <p className="min-h-12 text-[15px] leading-snug" aria-live={running ? "off" : "polite"}>{f.note}</p>
        <div className="mt-2 flex items-center gap-2">
          <button type="button" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Step back" className="grid size-9 place-items-center rounded-lg border border-line hover:bg-panel disabled:opacity-40">‹</button>
          <button type="button" onClick={() => { if (i === last) { setI(0); setPlaying(true); } else setPlaying(!playing); }} className="h-9 min-w-20 rounded-lg border border-line px-3 text-sm font-semibold hover:bg-panel">{i === last ? "Replay" : running ? "Pause" : "Play"}</button>
          <button type="button" onClick={() => go(i + 1)} disabled={i === last} aria-label="Step forward" className="grid size-9 place-items-center rounded-lg border border-line hover:bg-panel disabled:opacity-40">›</button>
          <span className="ml-auto text-xs tabular-nums text-muted">{i + 1} of {frames.length}</span>
        </div>
      </figcaption>
    </figure>
  );
}

function Picture({ f }: { f: Frame }) {
  if (f.nodes) {
    const at = new Map(f.nodes.map((n) => [n.id, n]));
    return (
      <div className="flex w-full flex-col items-center gap-2">
        <svg viewBox="0 0 100 60" className="w-full max-w-md" role="img" aria-label={f.note}>
          <defs><marker id="tip" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L6 3 L0 6z" fill="#8d93a7" /></marker></defs>
          {f.edges?.map(([a, b, tone], k) => {
            const p = at.get(a), q = at.get(b);
            if (!p || !q || a === b) return null;
            const d = Math.hypot(q.x - p.x, q.y - p.y), ux = (q.x - p.x) / d, uy = (q.y - p.y) / d;
            // Only the linked list is drawn with arrows. It is the one picture where all the nodes sit on one line.
            const arrow = f.nodes!.every((n) => n.y === f.nodes![0].y);
            return <line key={k} x1={p.x + ux * 7} y1={p.y + uy * 7} x2={q.x - ux * 7.5} y2={q.y - uy * 7.5} stroke={tone === "ok" ? "#5eead4" : tone === "dim" ? "#272b38" : "#565c70"} strokeWidth="1" markerEnd={arrow ? "url(#tip)" : undefined} />;
          })}
          {f.nodes.map((n) => (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r="6.2" fill={FILL[of(n.tone)]} stroke={n.tone && n.tone !== "dim" ? "none" : "#3a4053"} strokeWidth="0.7" />
              <text x={n.x} y={n.y + 1.5} textAnchor="middle" fontSize="4.4" fontWeight="700" fill={INK[of(n.tone)]} className="font-mono">{n.label}</text>
            </g>
          ))}
        </svg>
        {f.side && <Side {...f.side} />}
      </div>
    );
  }
  if (f.bars) {
    return (
      <div className="grid w-full max-w-md gap-2">
        {f.bars.map((b) => (
          <div key={b.label} className="grid grid-cols-[4.5rem_1fr_5.5rem] items-center gap-2 font-mono text-xs">
            <span className="text-muted">{b.label}</span>
            <span className="relative h-6 rounded-md bg-panel2"><span className="viz-bar absolute inset-0 rounded-md" style={{ background: b.tone === "dim" ? "#3a4053" : b.tone ? FILL[b.tone] : "#565c70", transform: `translateX(${b.from}%) scaleX(${(b.to - b.from) / 100})` }} /></span>
            <span className="text-right tabular-nums">{b.text}</span>
          </div>
        ))}
      </div>
    );
  }
  const n = f.cells?.length ?? 0;
  // Two pointers on the same box are drawn on separate rows, so their names never overlap.
  const ptrs = Object.entries(f.ptr ?? {});
  return (
    <div className="flex w-full flex-col items-center gap-4">
      {f.cells && (
        <div className="w-full max-w-lg" style={{ maxWidth: `${n * 3.6}rem` }}>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {f.cells.map((c, k) => (
              <div key={k} className="grid aspect-square place-items-center rounded-lg border font-mono text-sm font-bold sm:text-lg" style={{ background: FILL[of(c.tone)], color: INK[of(c.tone)], borderColor: c.tone && c.tone !== "dim" ? "transparent" : "#272b38", transition: "background-color 220ms ease, color 220ms ease" }}>{c.v || "·"}</div>
            ))}
          </div>
          {ptrs.map(([name, at]) => (
            <div key={name} className="h-5"><div className="viz-ptr" style={{ width: `${100 / n}%`, transform: `translateX(${at * 100}%)` }}><div className="flex justify-center whitespace-nowrap font-mono text-xs font-bold text-blue">↑{name}</div></div></div>
          ))}
        </div>
      )}
      {f.side && <Side {...f.side} />}
    </div>
  );
}

const Side = ({ label, items }: { label: string; items: string[] }) => (
  <div className="flex min-h-9 flex-wrap items-center justify-center gap-1.5 font-mono text-sm">
    <span className="text-xs text-muted">{label}</span>
    {items.length === 0 && <span className="text-xs text-muted">(empty)</span>}
    {items.map((x, k) => <span key={`${x}${k}`} className="pop-in rounded-md bg-markbg px-2 py-1 font-bold text-mark">{x}</span>)}
  </div>
);
