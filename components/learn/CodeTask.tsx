"use client";

import { useState } from "react";
import CodeEditor from "@/components/CodeEditor";
import { Code, Rich } from "@/components/learn/bits";
import { own } from "@/lib/account";
import { play } from "@/lib/learn/sound";
import type { Code as CodeEx } from "@/lib/learn/types";
import { usePython } from "@/lib/use-python";

// Unfinished code is kept, so you can leave a hard task and come back to it.
const DRAFT = "ll:task:";
function readDraft(id: string) {
  try { return localStorage.getItem(own(DRAFT + id)); } catch { return null; }
}
export function saveDraft(id: string, code: string | null) {
  try { if (code === null) localStorage.removeItem(own(DRAFT + id)); else localStorage.setItem(own(DRAFT + id), code); } catch { /* storage is full or blocked */ }
}
export function clearDrafts() {
  try { Object.keys(localStorage).filter((k) => k.startsWith(own(DRAFT))).forEach((k) => localStorage.removeItem(k)); } catch { /* storage is blocked */ }
}

type Case = { ok: boolean; input: string; got: string; want: string };
type Run = { error: string | null; results: Case[]; stdout: string };

/**
 * Write real Python and run it against tests.
 * Lessons: hints, then the solution, and you go on once it passes.
 * Ready check (`strict`): the same, but it cannot be skipped.
 * Placement (`exam`): only the first test is shown, and you hand it in once.
 */
export default function CodeTask({ ex, exam = false, strict = false, onDone }: { ex: CodeEx; exam?: boolean; strict?: boolean; onDone: (ok: boolean) => void }) {
  const { python, pyError, ask } = usePython();
  const [code, setCodeState] = useState(() => (exam ? ex.starter : readDraft(ex.id) ?? ex.starter));
  const setCode = (v: string) => {
    setCodeState(v);
    setRun(null);
    if (!exam) saveDraft(ex.id, v === ex.starter ? null : v);
  };
  const [run, setRun] = useState<Run | null>(null);
  const [busy, setBusy] = useState(false);
  const [hints, setHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [tries, setTries] = useState(0);
  const passed = !!run && !run.error && run.results.every((r) => r.ok);

  async function test(submit: boolean) {
    setBusy(true);
    const tests = exam && !submit ? ex.tests.slice(0, 1) : ex.tests;
    let r: Run;
    try {
      r = (await ask({ kind: "test", code, fn: ex.fn, casesJson: JSON.stringify(tests) }, 10000)) as Run;
    } catch (e) {
      r = { error: e instanceof Error ? e.message : "Something went wrong.", results: [], stdout: "" };
    }
    setBusy(false);
    const ok = !r.error && r.results.every((x) => x.ok);
    if (submit) return onDone(ok);
    setRun(r);
    setTries((t) => t + 1);
    play(ok ? "right" : "wrong");
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-2xl font-bold">{ex.title}</h2>
        <p className="mt-2 leading-relaxed"><Rich text={ex.q} /></p>
        <p className="mt-2 overflow-x-auto font-mono text-sm text-muted">{ex.fn}({ex.tests[0][0].map(py).join(", ")}) → {py(ex.tests[0][1])}</p>
      </div>
      <div className="overflow-hidden rounded-xl border border-line">
        <CodeEditor value={code} onChange={setCode} label={`Your code for ${ex.title}`} minLines={9} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => test(false)} disabled={busy || python !== "ready"} className={`${passed && !exam ? "chunk-ghost" : "chunk"} px-5 py-2.5 font-bold`}>{busy ? "Running…" : exam ? "Try the example" : "Run the tests"}</button>
        {exam && <button onClick={() => test(true)} disabled={busy || python !== "ready"} className="chunk px-5 py-2.5" style={{ "--c": "var(--ok)" } as React.CSSProperties}>Hand it in</button>}
        {passed && !exam && <button autoFocus onClick={() => onDone(!showSolution)} className="chunk pop-in px-5 py-2.5" style={{ "--c": "var(--ok)" } as React.CSSProperties}>Continue</button>}
        <span className="text-sm text-muted" role="status">
          {python === "loading" && "Loading Python, a few seconds…"}
          {python === "failed" && `Python could not load${pyError ? ` (${pyError.slice(0, 80)})` : ""}.${strict ? " Reload the page to try again." : ""}`}
        </span>
        {!exam && code !== ex.starter && <button onClick={() => setCode(ex.starter)} className="ml-auto rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:text-ink">Start over</button>}
        {(exam || (python === "failed" && !strict)) && <button onClick={() => onDone(false)} className="ml-auto rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:text-ink">{exam ? "I can't solve this yet" : "Skip for now"}</button>}
      </div>

      {run && (
        <div className="pop-in flex flex-col gap-2" role="status">
          {run.error && <p className="rounded-xl border border-bad bg-bad/10 px-4 py-3 font-mono text-sm">{run.error}</p>}
          {passed && <p className="font-bold text-ok">{exam ? "The example passes. Hand it in when you have thought about edge cases." : `All ${run.results.length} tests pass.`}</p>}
          {run.results.map((r, i) => (
            <div key={i} className={`rise-in overflow-x-auto rounded-xl border-l-4 bg-panel px-4 py-2.5 font-mono text-[13px] ${r.ok ? "border-ok" : "border-bad"}`} style={{ "--i": i } as React.CSSProperties}>
              <span className={`font-bold ${r.ok ? "text-ok" : "text-bad"}`}>{r.ok ? "✓ pass" : "✕ fail"}</span> <span className="text-muted">{ex.fn}({r.input})</span>
              {!r.ok && <div>got <b>{r.got}</b>, expected <b>{r.want}</b></div>}
            </div>
          ))}
          {run.stdout && <pre className="overflow-x-auto rounded-xl bg-panel px-4 py-2 font-mono text-xs text-muted">Printed: {run.stdout}</pre>}
        </div>
      )}

      {!exam && passed && !showSolution && (
        <details className="rounded-xl border border-line px-4 py-3">
          <summary className="cursor-pointer font-semibold">Compare with our solution</summary>
          <div className="mt-3"><Code code={ex.solution} /></div>
        </details>
      )}

      {!exam && !passed && (
        <div className="flex flex-col items-start gap-2">
          {ex.hints.slice(0, hints).map((h, i) => <p key={h} className="pop-in rounded-xl bg-markbg px-4 py-2.5 text-[15px]"><b className="text-mark">Hint {i + 1}.</b> <Rich text={h} /></p>)}
          {hints < ex.hints.length
            ? <button onClick={() => setHints(hints + 1)} className="rounded-lg text-sm font-semibold text-mark underline-offset-4 hover:underline">{hints ? "Another hint" : "Give me a hint"}</button>
            : tries >= 2 && !showSolution && <button onClick={() => setShowSolution(true)} className="rounded-lg text-sm font-semibold text-muted underline-offset-4 hover:underline">Show the solution</button>}
          {showSolution && <div className="w-full"><p className="mb-2 text-sm text-muted">Read it, then write it yourself above to go on.</p><Code code={ex.solution} /></div>}
        </div>
      )}
    </div>
  );
}

/** JSON value as Python would write it. */
function py(v: unknown): string {
  if (v === null) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (Array.isArray(v)) return `[${v.map(py).join(", ")}]`;
  if (v && typeof v === "object") return `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${py(x)}`).join(", ")}}`;
  return JSON.stringify(v);
}
