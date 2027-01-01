"use client";

import { CountUp } from "@/components/learn/bits";
import { LEVELS, SKILLS, type Result } from "@/lib/learn/engine";

/** Skills on a six-sided chart. The bars beside it carry the same numbers as text. */
export function Radar({ r, before }: { r: Result; before?: Result }) {
  const pt = (i: number, v: number) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2; return [110 + Math.cos(a) * 74 * v, 100 + Math.sin(a) * 74 * v] as const; };
  const shape = (x: Result) => SKILLS.map((s, i) => pt(i, Math.max(0.05, x.skills[s.id].score / 100)).join()).join(" ");
  return (
    <svg viewBox="-20 0 260 200" className="w-full max-w-sm" aria-hidden>
      {[0.25, 0.5, 0.75, 1].map((v) => <polygon key={v} points={SKILLS.map((_, i) => pt(i, v).join()).join(" ")} fill="none" stroke="var(--line)" />)}
      {SKILLS.map((s, i) => { const [x, y] = pt(i, 1); return <line key={s.id} x1="110" y1="100" x2={x} y2={y} stroke="var(--line)" />; })}
      {before && <polygon points={shape(before)} fill="none" stroke="var(--muted)" strokeDasharray="4 4" />}
      <polygon points={shape(r)} fill="var(--blue)" fillOpacity="0.28" stroke="var(--blue)" strokeWidth="2.5" strokeLinejoin="round" className="pop-in" style={{ transformOrigin: "110px 100px" }} />
      {SKILLS.map((s, i) => { const [x, y] = pt(i, 1.17); return <text key={s.id} x={x} y={y + 4} textAnchor={x < 105 ? "end" : x > 115 ? "start" : "middle"} fontSize="11" fill="var(--ink)" transform={x < 105 ? "translate(6 0)" : x > 115 ? "translate(-6 0)" : undefined}>{s.short}</text>; })}
    </svg>
  );
}

/** One bar per skill, with the margin of error drawn as a lighter band. */
export function SkillBars({ r }: { r: Result }) {
  return (
    <ul className="flex w-full flex-col gap-3.5">
      {SKILLS.map((s, i) => {
        const k = r.skills[s.id];
        const spread = (k.sd / 4.8) * 100;
        const from = Math.max(0, k.score - spread), to = Math.min(100, k.score + spread);
        return (
          <li key={s.id} className="rise-in" style={{ "--i": i } as React.CSSProperties}>
            <div className="flex items-baseline justify-between text-sm"><span className="font-semibold">{s.name}</span><span className="tabular-nums text-muted">{k.score}{k.total > 0 && ` · ${k.right} of ${k.total} right`}</span></div>
            <div className="relative mt-1.5 h-3 rounded-full bg-panel2">
              {k.total > 0 && <span className="absolute inset-y-0 rounded-full bg-blue/25" style={{ left: `${from}%`, width: `${to - from}%` }} />}
              <span className="absolute inset-y-0 left-0 rounded-full bg-blue" style={{ width: `${Math.max(2, k.score)}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Ladder({ level }: { level: number }) {
  return (
    <ol className="flex w-full items-end gap-1.5" aria-label={`Level ${level + 1} of ${LEVELS.length}: ${LEVELS[level].name}`}>
      {LEVELS.map((l, i) => (
        <li key={l.name} className="rise-in flex min-w-0 flex-1 flex-col items-center gap-1.5" style={{ "--i": i * 2 } as React.CSSProperties}>
          <span aria-hidden className="w-full rounded-t-lg" style={{ height: 14 + i * 11, background: i === level ? "var(--mark)" : i < level ? "var(--blue)" : "var(--panel2)" }} />
          <span className={`w-full truncate text-center text-[11px] sm:text-xs ${i === level ? "font-bold text-mark" : "text-muted"}`}>{l.name.split(" ")[0].replace("-level", "")}</span>
        </li>
      ))}
    </ol>
  );
}

export function ScoreCard({ r }: { r: Result }) {
  const margin = Math.round((r.sd / 4.8) * 100);
  return (
    <div className="flex w-full flex-col gap-6 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm text-muted">Your level</p><h2 className="text-balance text-4xl font-extrabold text-mark sm:text-5xl">{LEVELS[r.level].name}</h2></div>
        <div className="flex gap-7">
          <div><p className="text-sm text-muted">Score</p><p className="font-display text-4xl font-extrabold"><CountUp to={r.score} /><span className="text-base font-semibold text-muted"> / 100</span></p></div>
          <div><p className="text-sm text-muted">Grade</p><p className="font-display text-4xl font-extrabold text-blue">{r.grade}</p></div>
        </div>
      </div>
      <Ladder level={r.level} />
      <p className="text-[15px]">{LEVELS[r.level].blurb}{r.score > 0 && <span className="text-muted"> Your score could be about {margin} points higher or lower, as with any short test. The grade covers the whole road to Staff, so it starts low and climbs with you.</span>}</p>
    </div>
  );
}
