"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AlgoAnim from "@/components/learn/AlgoAnim";
import Bit, { BossBug } from "@/components/learn/Bit";
import { Ask, Bar, Code, Confetti, CountUp, Flame, Rich } from "@/components/learn/bits";
import CodeTask from "@/components/learn/CodeTask";
import ExerciseView, { answerText, type Draft } from "@/components/learn/Exercise";
import { BADGES, finishSession, type Mode, type Reward } from "@/lib/learn/progress";
import { BOSS_HEARTS, LIGHTNING_SECONDS } from "@/lib/learn/session";
import { play } from "@/lib/learn/sound";
import { getProgress, setProgress, today } from "@/lib/learn/store";
import type { Exercise } from "@/lib/learn/types";

type Props = {
  mode: Mode; title: string; items: Exercise[]; hue: string;
  unit?: string; lesson?: number; bossName?: string; bossHp?: number;
  /** Leave the session. `finished` is false when it was closed early. */
  onExit: (finished: boolean) => void;
  onRetry?: () => void;
  exitLabel?: string;
  /** Where to go after beating a boss: the unit's LeetCode problems. */
  solve?: string;
};

type BossWin = "first" | "rematch" | "replay";
const CHEERS = ["Correct!", "Nice.", "Exactly.", "You got it.", "Clean.", "That's it."];

export default function Player({ mode, title, items, hue, unit, lesson, bossName, bossHp = 8, onExit, onRetry, exitLabel = "Continue", solve }: Props) {
  const [queue, setQueue] = useState(items);
  const [at, setAt] = useState(0);
  const [draft, setDraft] = useState<Draft>(null);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [marks, setMarks] = useState<{ id: string; ok: boolean }[]>([]);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [hp, setHp] = useState(bossHp);
  const [hearts, setHearts] = useState(BOSS_HEARTS);
  const [points, setPoints] = useState(0);
  const [left, setLeft] = useState(LIGHTNING_SECONDS);
  const [started, setStarted] = useState(mode !== "boss" && mode !== "lightning");
  const [leaving, setLeaving] = useState(false);
  const [end, setEnd] = useState<{ reward: Reward; won: boolean; bossWin: BossWin } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const ex = queue[at];
  const boss = mode === "boss", fast = mode === "lightning";

  const finish = useCallback((won: boolean, m: { id: string; ok: boolean }[], top: number) => {
    const old = getProgress();
    const { p, reward } = finishSession(old, { mode, unit, lesson, marks: m, combo: top, won }, today());
    setProgress(p);
    setEnd({ reward, won, bossWin: !unit || !old.bosses[unit] ? "first" : p.rematch[unit] && !old.rematch[unit] ? "rematch" : "replay" });
    play(won ? "win" : "lose");
  }, [mode, unit, lesson]);

  // Lightning rounds end when the clock does.
  const running = fast && started && !end && !leaving;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => {
      if (left <= 1) finish(true, marks, best);
      else setLeft(left - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [running, left, finish, marks, best]);

  const next = useCallback(() => {
    if (boss && (hp <= 0 || hearts <= 0)) return finish(hp <= 0, marks, best);
    if (at + 1 >= queue.length) return finish(true, marks, best);
    setAt(at + 1);
    setDraft(null);
    setChecked(null);
    scroller.current?.scrollTo({ top: 0 });
  }, [boss, hp, hearts, at, queue.length, marks, best, finish]);

  const mark = useCallback((ok: boolean) => {
    const c = ok ? combo + 1 : 0;
    setChecked(ok);
    setCombo(c);
    setBest(Math.max(best, c));
    // Only the first try counts for XP and for review.
    if (!marks.some((m) => m.id === ex.id)) setMarks([...marks, { id: ex.id, ok }]);
    if (boss) { if (ok) setHp(hp - 1); else setHearts(hearts - 1); }
    else if (fast) { if (ok) setPoints(points + 1 + Math.floor(c / 5)); }
    else if (!ok && ex.kind !== "code") setQueue([...queue, ex]);
    play(ok ? (boss ? "hit" : "right") : "wrong", c);
  }, [combo, best, marks, ex, boss, fast, hp, hearts, points, queue]);

  // In a lightning round the next question comes by itself. A miss stays a little longer, so you can read it.
  useEffect(() => {
    if (!fast || checked === null || end) return;
    const t = setTimeout(next, checked ? 350 : 1400);
    return () => clearTimeout(t);
  }, [fast, checked, next, end]);

  const onDraft = useCallback((d: Draft) => {
    setDraft(d);
    if (fast && d) mark(d.ok);
  }, [fast, mark]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (end || leaving || !started || ex?.kind === "code") return;
      // Enter on a focused answer should check it, and not press the answer again.
      if (e.key !== "Enter" || e.repeat || (e.target as HTMLElement).closest?.("[data-own-enter]")) return;
      if (ex.kind === "teach" || checked !== null) { if (!fast) { e.preventDefault(); next(); } }
      else if (draft && !fast) { e.preventDefault(); mark(draft.ok); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [end, leaving, started, ex, checked, draft, fast, next, mark]);

  const cheer = useMemo(() => (combo >= 3 ? `${combo} in a row!` : CHEERS[at % CHEERS.length]), [combo, at]);

  if (end) return <EndScreen {...end} mode={mode} marks={marks} best={best} points={points} title={title} bossName={bossName} hue={hue} onExit={() => onExit(true)} onRetry={onRetry} exitLabel={exitLabel} solve={solve} />;

  if (!started) {
    return (
      <Shell>
        <div className="m-auto flex max-w-md flex-col items-center gap-5 px-6 py-10 text-center">
          <div className="pop-in">{boss ? <BossBug hue={hue} size={150} /> : <Bit mood="happy" size={130} />}</div>
          <h1 className="text-4xl font-extrabold">{boss ? bossName : "Lightning round"}</h1>
          <p className="text-lg text-muted">{boss ? `The boss of ${title}. Land ${bossHp} right answers to win. You have ${BOSS_HEARTS} hearts.` : `${LIGHTNING_SECONDS} seconds. Answer as many as you can. Every 5 in a row makes each answer worth one point more.`}</p>
          <button autoFocus onClick={() => setStarted(true)} className="chunk w-full px-6 py-3.5 text-lg" style={{ "--c": hue } as React.CSSProperties}>{boss ? "Fight" : "Start the clock"}</button>
          <button onClick={() => onExit(false)} className="font-semibold text-muted hover:text-ink">Not now</button>
        </div>
      </Shell>
    );
  }

  const answer = answerText(ex);
  return (
    <Shell>
      <header data-own-enter className="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 py-4">
        <button onClick={() => (marks.length ? setLeaving(true) : onExit(false))} aria-label="Leave" className="grid size-10 shrink-0 place-items-center rounded-lg text-xl text-muted hover:bg-panel2 hover:text-ink">✕</button>
        {fast ? (
          <>
            <Bar value={left / LIGHTNING_SECONDS} hue={left <= 10 ? "var(--bad)" : hue} label="Time left" className="h-4 flex-1" />
            <span className="w-10 text-right text-lg font-bold tabular-nums">{left}s</span>
            <span className="min-w-14 text-right text-lg font-bold tabular-nums text-mark">{points} pt</span>
          </>
        ) : boss ? (
          <>
            <Bar value={hp / bossHp} hue={hue} label={`${bossName} health`} className="h-4 flex-1" />
            <span className="flex gap-1 text-xl" aria-label={`${hearts} hearts left`}>{Array.from({ length: BOSS_HEARTS }, (_, i) => <span key={i} aria-hidden className={`transition-opacity ${i < hearts ? "text-bad" : "opacity-20 grayscale"}`}>♥</span>)}</span>
          </>
        ) : (
          <>
            <Bar value={(at + (checked !== null ? 1 : 0)) / queue.length} hue={hue} label="Lesson progress" className="h-4 flex-1" />
            <span className={`flex w-12 items-center justify-end gap-1 font-bold tabular-nums ${combo >= 3 ? "text-[#ff9f45]" : "invisible"}`}><Flame lit size={18} />{combo}</span>
          </>
        )}
      </header>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        <div key={at} className="slide-in mx-auto flex min-h-full w-full max-w-2xl flex-col justify-center px-4 py-6">
          {boss && <div key={`${hp}${hearts}`} className="relative mx-auto -mt-2 mb-4">{<BossBug hue={hue} size={84} state={checked ? (hp <= 0 ? "dead" : "hurt") : "idle"} />}{checked && <span aria-hidden className="float-up absolute -right-7 top-1 text-xl font-extrabold text-mark">-1</span>}</div>}
          {ex.kind === "teach" ? (
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-4"><Bit mood="idle" size={64} /><h2 className="text-balance text-3xl font-extrabold leading-tight">{ex.title}</h2></div>
              <p className="text-lg leading-relaxed"><Rich text={ex.body} /></p>
              {ex.anim && <AlgoAnim name={ex.anim} />}
              {ex.code && <Code code={ex.code} />}
            </div>
          ) : ex.kind === "code" ? (
            <div data-own-enter><CodeTask ex={ex} onDone={(ok) => { const m = [...marks, { id: ex.id, ok }]; setMarks(m); if (at + 1 >= queue.length) finish(true, m, best); else { setAt(at + 1); } }} /></div>
          ) : (
            <ExerciseView key={`${ex.id}${at}`} ex={ex} onDraft={onDraft} checked={checked !== null} />
          )}
        </div>
      </div>

      {ex.kind !== "code" && !fast && (
        <footer className={`border-t ${checked === null ? "border-line" : checked ? "sheet-in border-ok bg-[#10251f]" : "sheet-in border-bad bg-[#2a151b]"}`}>
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div aria-live="polite" className="min-w-0 flex-1">
              {checked !== null && ex.kind !== "teach" && (
                <div className="flex items-start gap-3">
                  <span className="hidden sm:block"><Bit mood={checked ? "happy" : "sad"} size={54} /></span>
                  <div className="max-h-[32vh] min-w-0 overflow-y-auto">
                    <p className={`text-lg font-bold ${checked ? "text-ok" : "text-bad"}`}>{checked ? cheer : "Not quite."}</p>
                    {!checked && answer && <p className="text-sm">Answer: {answer.code ? <code className="whitespace-pre-wrap break-words font-mono font-bold">{answer.text}</code> : <b><Rich text={answer.text} /></b>}</p>}
                    <p className="text-[15px] leading-snug"><Rich text={ex.why} /></p>
                  </div>
                </div>
              )}
            </div>
            <button disabled={ex.kind !== "teach" && checked === null && !draft} onClick={() => (ex.kind === "teach" || checked !== null ? next() : mark(draft!.ok))} className="chunk shrink-0 px-8 py-3 text-lg sm:min-w-40" style={{ "--c": checked === null ? hue : checked ? "var(--ok)" : "var(--bad)" } as React.CSSProperties}>{ex.kind === "teach" ? "Got it" : checked === null ? "Check" : "Continue"}</button>
          </div>
        </footer>
      )}
      {leaving && <Ask title="Leave now?" body="What you did in this session will not be saved." yes="Leave" no="Keep going" onYes={() => onExit(false)} onNo={() => setLeaving(false)} />}
    </Shell>
  );
}

/** Covers the whole window, so nothing pulls you out of the lesson. */
export function Shell({ children }: { children: React.ReactNode }) {
  return <div className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-paper">{children}</div>;
}

function EndScreen({ reward, won, bossWin, mode, marks, best, points, title, bossName, hue, onExit, onRetry, exitLabel, solve }: {
  reward: Reward; won: boolean; bossWin: BossWin; mode: Mode; marks: { ok: boolean }[]; best: number; points: number; title: string; bossName?: string; hue: string;
  onExit: () => void; onRetry?: () => void; exitLabel: string; solve?: string;
}) {
  const right = marks.filter((m) => m.ok).length;
  const perfect = marks.length > 0 && right === marks.length;
  const head = mode === "boss" ? (won ? `${bossName} is defeated!` : `${bossName} got away`) : mode === "lightning" ? `${points} points` : perfect ? "Perfect run!" : mode === "lesson" ? "Lesson complete" : "Session complete";
  const sub = mode === "boss" ? (won ? { first: `You finished ${title}. Come back in a week for the rematch.`, rematch: `A week later and you still know ${title}. That is mastery.`, replay: `You beat it again.` }[bossWin] : "You were close. The questions you missed will come back in Review.") : mode === "lightning" ? `${right} right out of ${marks.length}.` : right < marks.length ? "What you missed will come back tomorrow in Review." : "No mistakes at all.";
  const stats = [
    ["XP earned", <CountUp key="x" to={reward.xp + reward.bonus} />, "text-mark"],
    ["Right first time", `${marks.length ? Math.round((right / marks.length) * 100) : 0}%`, "text-ok"],
    ["Best combo", String(best), "text-blue"],
  ] as const;
  return (
    <Shell>
      {won && (mode === "boss" || perfect || reward.badges.length > 0) && <Confetti />}
      <div className="m-auto flex w-full max-w-lg flex-col items-center gap-6 px-5 py-10 text-center">
        <div className="pop-in">{mode === "boss" ? (won ? <span className="relative block"><Bit mood="happy" size={140} /></span> : <BossBug hue={hue} size={140} />) : <Bit mood="happy" size={140} />}</div>
        <div><h1 className="text-balance text-4xl font-extrabold">{head}</h1><p className="mt-2 text-lg text-muted">{sub}</p></div>
        <dl className="grid w-full grid-cols-3 gap-3">
          {stats.map(([k, v, c], i) => (
            <div key={k} className="rise-in flex flex-col-reverse rounded-2xl border border-line bg-panel px-2 py-4" style={{ "--i": i + 2 } as React.CSSProperties}><dt className="text-xs text-muted">{k}</dt><dd className={`font-display text-3xl font-extrabold ${c}`}>{v}</dd></div>
          ))}
        </dl>
        <Rewards reward={reward} />
        <div className="flex w-full flex-col gap-3">
          {!won && onRetry && <button autoFocus onClick={onRetry} className="chunk px-6 py-3.5 text-lg" style={{ "--c": hue } as React.CSSProperties}>Try again</button>}
          {won && solve && <Link href={solve} className="chunk px-6 py-3.5 text-lg" style={{ "--c": hue } as React.CSSProperties}>Solve a real LeetCode question</Link>}
          <button autoFocus={won} onClick={onExit} className={`${(!won && onRetry) || (won && solve) ? "chunk-ghost font-bold" : "chunk"} px-6 py-3.5 text-lg`}>{exitLabel}</button>
        </div>
      </div>
    </Shell>
  );
}

/** Streak, goal, quests and badges that were just earned. */
export function Rewards({ reward }: { reward: Reward }) {
  const rows = [
    reward.streakUp && { icon: <Flame lit size={26} />, a: `${reward.streak} day streak`, b: reward.streak === 1 ? "Come back tomorrow to keep it going." : "One more day in a row." },
    reward.goalHit && { icon: "◎", a: "Daily goal reached", b: "Anything more today is extra." },
    ...reward.quests.map((q) => ({ icon: "✓", a: "Quest done: +10 XP", b: q })),
    ...reward.badges.map((id) => { const b = BADGES.find((x) => x.id === id)!; return { icon: b.icon, a: `New badge: ${b.name}`, b: b.how }; }),
  ].filter((x) => !!x);
  if (!rows.length) return null;
  return (
    <ul className="flex w-full flex-col gap-2 text-left">
      {rows.map((r, i) => (
        <li key={`${r.a}${i}`} className="rise-in flex items-center gap-4 rounded-2xl border border-line bg-panel px-4 py-3" style={{ "--i": i + 5 } as React.CSSProperties}>
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-markbg font-bold text-mark">{r.icon}</span>
          <span><b className="block">{r.a}</b><span className="text-sm text-muted">{r.b}</span></span>
        </li>
      ))}
    </ul>
  );
}
