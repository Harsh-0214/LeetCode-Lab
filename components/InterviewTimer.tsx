"use client";

import { useEffect, useState } from "react";

// A countdown for practicing under interview pressure. Off by default.
export default function InterviewTimer({ minutes = 25 }: { minutes?: number }) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = setTimeout(() => setLeft((x) => (x === null ? x : x - 1)), 1000);
    return () => clearTimeout(t);
  }, [left]);

  if (left === null) {
    return (
      <button
        onClick={() => setLeft(minutes * 60)}
        title="Practice like the real thing: solve it before time runs out"
        className="rounded-lg border border-line px-3 py-1.5 text-sm text-muted hover:bg-panel2 hover:text-ink"
      >
        Start {minutes}-min timer
      </button>
    );
  }
  const m = Math.floor(left / 60);
  const s = String(left % 60).padStart(2, "0");
  return (
    <button
      onClick={() => setLeft(null)}
      title="Stop the timer"
      className={`rounded-lg border px-3 py-1.5 font-mono text-sm ${left === 0 ? "border-bad text-bad" : left < 300 ? "border-mark text-mark" : "border-line"}`}
    >
      {left === 0 ? "Time is up" : `${m}:${s}`}
    </button>
  );
}
