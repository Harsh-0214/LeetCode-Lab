"use client";

import { useEffect, useState } from "react";
import { highlightLines } from "@/lib/highlight";

const COLORS = ["#9d8cff", "#ffd43b", "#5eead4", "#ff7a85"];

/** A burst of the logo's four colors. Draw it once per celebration. */
export function Confetti({ count = 70 }: { count?: number }) {
  const [bits] = useState(() =>
    Array.from({ length: count }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const far = 160 + Math.random() * 420;
      return {
        i, c: COLORS[i % 4], w: 7 + Math.random() * 7,
        style: {
          "--dx": `${Math.cos(angle) * far}px`, "--dy": `${Math.sin(angle) * far * 0.7 + 260}px`, "--r": `${Math.random() * 900 - 450}deg`,
          "--t": `${1100 + Math.random() * 1100}ms`, "--d": `${Math.random() * 160}ms`,
        } as React.CSSProperties,
      };
    }),
  );
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {bits.map((b) => <i key={b.i} className="confetti absolute left-1/2 top-1/3 rounded-sm" style={{ ...b.style, width: b.w, height: b.w * 0.6, background: b.c }} />)}
    </div>
  );
}

/** Counts up to a number. Shows the final number at once when motion is reduced. */
export function CountUp({ to, ms = 900 }: { to: number; ms?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    let raf = requestAnimationFrame(function tick(t) {
      const k = still ? 1 : Math.min(1, (t - t0) / ms);
      setN(Math.round(to * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <span className="tabular-nums">{n.toLocaleString("en")}</span>;
}

export function Flame({ lit, size = 18 }: { lit: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={lit ? "flicker" : ""}>
      <path d="M12 1.5c1 4 6.5 6.500 6.500 13A6.500 6.500 0 0 1 12 22.500a6.500 6.500 0 0 1-6.500-7.500c0-3 1.800-4.500 2.500-7 1.500 1 2.200 2.200 2.500 3.500C12 9 12.500 5 12 1.500z" fill={lit ? "#ff9f45" : "#3a4053"} />
      <path d="M12 12c.6 2 3 3 3 6a3 3 0 0 1-6 0c0-2 2-3.500 3-6z" fill={lit ? "#ffd43b" : "#272b38"} />
    </svg>
  );
}

export function Ring({ value, size = 44, hue = "var(--blue)", children }: { value: number; size?: number; hue?: string; children?: React.ReactNode }) {
  const r = 20, len = 2 * Math.PI * r;
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="24" cy="24" r={r} fill="none" stroke="var(--panel2)" strokeWidth="5" />
        <circle cx="24" cy="24" r={r} fill="none" stroke={hue} strokeWidth="5" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - Math.min(1, value))} opacity={value > 0 ? 1 : 0} style={{ transition: "stroke-dashoffset 700ms var(--out)" }} />
      </svg>
      <span className="relative">{children}</span>
    </span>
  );
}

export function Bar({ value, hue = "var(--blue)", label, className = "h-2.5" }: { value: number; hue?: string; label: string; className?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className={`overflow-hidden rounded-full bg-panel2 ${className}`}>
      <div className="h-full w-full rounded-full" style={{ background: hue, transform: `translateX(${pct - 100}%)`, transition: "transform 500ms var(--out)" }} />
    </div>
  );
}

/** Python code with colors. */
export function Code({ code, children }: { code: string; children?: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-[#1e1e1e] py-3 font-mono text-[13px] leading-6 text-[#d4d4d4]">
      {children ?? highlightLines(code).map((line, i) => <CodeLine key={i} line={line} />)}
    </div>
  );
}
export const CodeLine = ({ line }: { line: { text: string; color?: string }[] }) => (
  <div className="whitespace-pre px-4">{line.length ? line.map((t, k) => <span key={k} style={{ color: t.color }}>{t.text}</span>) : " "}</div>
);

/** Text where `backticks` become code. */
export function Rich({ text }: { text: string }) {
  return <>{text.split("`").map((t, i) => (i % 2 ? <code key={i} className="rounded bg-panel2 px-1.5 py-0.5 font-mono text-[0.88em] text-[#dcdcaa]">{t}</code> : t))}</>;
}

/** Closes on Escape and keeps the focus inside, both handled by the browser. */
export function Ask({ title, body, yes, no, onYes, onNo }: { title: string; body: string; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  return (
    <dialog ref={(d) => { if (d && !d.open) d.showModal(); }} onCancel={(e) => { e.preventDefault(); onNo(); }} className="pop-in m-auto w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-line bg-panel p-6 text-ink backdrop:bg-black/60">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-muted">{body}</p>
      <div className="mt-5 flex flex-col gap-3">
        <button autoFocus onClick={onNo} className="chunk px-4 py-2.5">{no}</button>
        <button onClick={onYes} className="rounded-lg px-4 py-2 font-semibold text-bad hover:bg-panel2">{yes}</button>
      </div>
    </dialog>
  );
}
