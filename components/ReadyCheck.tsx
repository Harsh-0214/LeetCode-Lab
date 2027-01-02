"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import CodeTask, { saveDraft } from "@/components/learn/CodeTask";
import ExerciseView, { type Draft } from "@/components/learn/Exercise";
import { Bar, Rich } from "@/components/learn/bits";
import type { Problem } from "@/lib/guide";
import { READY_XP, finishReady, readyCount, readyKey } from "@/lib/learn/progress";
import { play } from "@/lib/learn/sound";
import { today, updateProgress, useProgress } from "@/lib/learn/store";
import type { Graded } from "@/lib/learn/types";

type Step = { text: string; items: Graded[] };

/** The last part of a chapter: prove each point to open the next one, and all of them to open the problems. */
export default function ReadyCheck({ chapterId, steps }: { chapterId: string; steps: Step[] }) {
  const p = useProgress();
  const top = useRef<HTMLDivElement>(null);
  const passed = steps.map((s) => !!p?.ready[readyKey(chapterId, s.text)]);
  const count = passed.filter(Boolean).length, now = passed.indexOf(false);
  const pass = (s: Step) => {
    updateProgress((old) => finishReady(old, readyKey(chapterId, s.text), today()));
    play("win");
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
  };
  return (
    <div ref={top} className="flex scroll-mt-20 flex-col gap-3">
      <p className="text-sm text-muted">Pass each step to open the next one. A miss starts that step again. All {steps.length} steps open the practice problems.</p>
      <div className="flex items-center gap-3">
        <Bar value={count / steps.length} hue="var(--hue)" label="Steps passed" className="h-2 flex-1" />
        <span className="text-sm tabular-nums text-muted">{count} of {steps.length} passed</span>
      </div>
      <ol className="flex flex-col gap-2">
        {steps.map((s, i) => {
          const open = !!p && i === now;
          return (
            <li key={s.text} className={`rounded-2xl border ${open ? "border-[var(--hue)] bg-panel" : "border-line"}`}>
              <div className={`flex items-start gap-3 p-4 ${passed[i] || open ? "" : "text-muted"}`}>
                <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold ${passed[i] || open ? "bg-[var(--hue)] text-[#0c0d12]" : "bg-panel2"}`}>{passed[i] ? "✓" : i + 1}</span>
                <span className="flex-1 pt-0.5 font-semibold">{s.text}</span>
                <span className="shrink-0 pt-1 text-xs text-muted">{passed[i] ? "Passed" : open ? `+${READY_XP} XP` : "Locked"}</span>
              </div>
              {open && <StepTest items={s.items} onPass={() => pass(s)} />}
            </li>
          );
        })}
      </ol>
      {count === steps.length && <p role="status" className="pop-in rounded-2xl border border-ok bg-[#10251f] p-4 font-semibold">You are ready. The practice problems are open.</p>}
    </div>
  );
}

function StepTest({ items, onPass }: { items: Graded[]; onPass: () => void }) {
  const [at, setAt] = useState(0);
  const [round, setRound] = useState(0);
  const [draft, setDraft] = useState<Draft>(null);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [peeked, setPeeked] = useState(false);
  const ex = items[at];

  const go = (ok: boolean) => {
    setDraft(null);
    setChecked(null);
    if (!ok) { setAt(0); setRound(round + 1); }
    else if (at + 1 < items.length) setAt(at + 1);
    else onPass();
  };

  return (
    <div className="border-t border-line p-4">
      <p className="mb-3 text-xs text-muted">Question {at + 1} of {items.length}</p>
      {ex.kind === "code" ? (
        <>
          {peeked && <p role="status" className="mb-3 rounded-xl bg-markbg px-4 py-2.5 text-sm">You looked at the solution, so here is the task once more. Now write it from memory.</p>}
          <CodeTask key={`${ex.id}${round}`} ex={ex} strict onDone={(ok) => {
            setPeeked(!ok);
            // The solution was shown: the same task again, from an empty editor.
            if (ok) go(true); else { saveDraft(ex.id, null); setRound(round + 1); }
          }} />
        </>
      ) : (
        <>
          <ExerciseView key={`${ex.id}${round}`} ex={ex} onDraft={setDraft} checked={checked !== null} />
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div aria-live="polite" className="min-w-0 flex-1">
              {checked !== null && <><p className={`font-bold ${checked ? "text-ok" : "text-bad"}`}>{checked ? "Correct." : "Not quite."}</p><p className="text-[15px] leading-snug"><Rich text={ex.why} /></p></>}
            </div>
            <button disabled={checked === null && !draft} onClick={() => { if (checked === null) { setChecked(draft!.ok); play(draft!.ok ? "right" : "wrong"); } else go(checked); }} className="chunk shrink-0 px-6 py-2.5" style={{ "--c": checked === null ? "var(--hue)" : checked ? "var(--ok)" : "var(--bad)" } as React.CSSProperties}>
              {checked === null ? "Check" : checked ? "Continue" : "Start this step again"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const diffColor = { Easy: "text-ok", Medium: "text-mark", Hard: "text-bad" } as const;

/** The practice problems of a chapter. New ones open once the ready check is passed. */
export function ChapterProblems({ chapterId, steps, problems, saved }: { chapterId: string; steps: string[]; problems: Problem[]; saved: number[] }) {
  const p = useProgress();
  const left = p ? steps.length - readyCount(p, chapterId, steps) : steps.length;
  const isDone = (q: Problem) => saved.includes(q.number) || !!p?.solved[q.number];
  const have = problems.filter(isDone).length;
  return (
    <>
    <div className="shrink-0 border-b border-line px-4 py-4">
      <h2 className="text-lg font-bold">Practice problems</h2>
      <div className="mt-2 flex items-center gap-2">
        <Bar value={have / problems.length} hue="var(--hue)" label="Problems solved" className="h-1.5 flex-1" />
        <span className="font-mono text-xs text-muted">{have}/{problems.length}</span>
      </div>
    </div>
    <div className="min-h-0 flex-1 overflow-auto p-2">
      {p && left > 0 && <p className="m-2 rounded-xl bg-panel2 px-4 py-3 text-sm">Pass the ready check at the end of this chapter to open these. {left} step{left > 1 ? "s" : ""} to go.</p>}
      <ul>
        {problems.map((q) => {
          const done = isDone(q);
          const row = (
            <>
              <span className={`w-4 text-center ${done ? "text-ok" : "text-line"}`} aria-hidden>{done ? "✓" : "○"}</span>
              <span className="flex-1"><span className="block text-sm font-medium">{q.title}</span><span className="font-mono text-xs text-muted">{q.number}{q.premium ? " · Premium" : ""}</span></span>
              <span className={`text-xs font-semibold ${diffColor[q.difficulty]}`}>{q.difficulty}</span>
              <span className="sr-only">{done ? "Solved" : left ? "Locked" : "Not solved"}</span>
            </>
          );
          const box = "flex items-center gap-3 rounded-lg px-3 py-3";
          return <li key={q.number}>{left && !done ? <div className={`${box} opacity-50`}>{row}</div> : <Link href={`/problems/${q.number}`} className={`${box} hover:bg-panel2`}>{row}</Link>}</li>;
        })}
      </ul>
    </div>
    </>
  );
}
