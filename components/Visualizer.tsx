"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Value from "@/components/Value";
import type { Snap, Step, TraceResult } from "@/lib/trace-types";
import { fmt } from "@/lib/format";
import { highlightLines } from "@/lib/highlight";

type Frame = { fn: string; vars: Record<string, Snap> };

// For every step, work out the stack of function calls (matters for recursion).
function buildFrames(steps: Step[]) {
  const frames: Frame[] = [];
  const perStep: Frame[][] = [];
  for (const s of steps) {
    if (s.ev === "call") frames.push({ fn: s.fn, vars: s.vars });
    else if (frames.length) frames[frames.length - 1] = { fn: s.fn, vars: s.vars };
    perStep.push(frames.map((f) => ({ ...f })));
    if (s.ev === "return") frames.pop();
  }
  return perStep;
}

/** Variables of the same frame one step earlier, so changes can be highlighted. */
function previousVars(steps: Step[], i: number): Record<string, Snap> | undefined {
  const here = steps[i];
  for (let j = i - 1; j >= 0; j--) {
    const s = steps[j];
    if (s.depth === here.depth && s.fn === here.fn) return s.ev === "call" && here.ev === "call" ? undefined : s.vars;
    if (s.depth < here.depth && s.ev === "call") break;
  }
  return undefined;
}

const indent = (t: string) => t.length - t.trimStart().length;

/** Plain-English caption for the line about to run, plus what the last line changed. */
function narrate(steps: Step[], i: number, lines: string[]) {
  const step = steps[i];
  const src = (lines[step.line - 1] ?? "").trim();
  const nextStep = steps[i + 1];
  let does = "";
  if (step.ev === "call") does = `Start running ${step.fn}.`;
  else if (step.ev === "return") does = `${step.fn} is finished and hands back its answer.`;
  else if (/^for\s/.test(src)) does = "Take the next item from the collection and give it a name. When there are no items left, the loop ends.";
  else if (/^while\s/.test(src)) does = "Check the condition. If it is true, run the body again.";
  else if (/^(if|elif)\s/.test(src)) {
    const took = nextStep && nextStep.depth === step.depth && indent(lines[nextStep.line - 1] ?? "") > indent(lines[step.line - 1] ?? "");
    does = nextStep ? (took ? "Check the condition. It is true, so the code inside runs." : "Check the condition. It is false, so Python skips the code inside.") : "Check the condition.";
  } else if (/^else\b/.test(src)) does = "No earlier condition was true, so this branch runs.";
  else if (/^return\b/.test(src)) does = "Stop here and hand back this value.";
  else if (/^(break)\b/.test(src)) does = "Leave the loop right now.";
  else if (/^(continue)\b/.test(src)) does = "Skip the rest of this round and go to the next item.";
  else if (/^[\w\[\]., ]+\s*([+\-*/]|\/\/)?=[^=]/.test(src)) does = "Work out the right-hand side, then store the result in the name on the left.";
  else if (src) does = "Run this line.";

  // what changed since the previous step in the same function
  const changes: string[] = [];
  for (let j = i - 1; j >= 0; j--) {
    const p = steps[j];
    if (p.depth === step.depth && p.fn === step.fn) {
      for (const [name, v] of Object.entries(step.vars)) {
        const before = p.vars[name];
        if (!before) changes.push(`${name} is now ${fmt(v)}`);
        else if (fmt(before) !== fmt(v)) changes.push(`${name} changed from ${fmt(before)} to ${fmt(v)}`);
      }
      break;
    }
  }
  return { src, does, changes };
}

export default function Visualizer({
  code,
  trace,
  onEdit,
}: {
  code: string;
  trace: TraceResult;
  onEdit: () => void;
}) {
  const { steps } = trace;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [delay, setDelay] = useState(700);
  const codeBox = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => code.split("\n"), [code]);
  const colored = useMemo(() => highlightLines(code), [code]);
  const stacks = useMemo(() => buildFrames(steps), [steps]);
  const last = steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (i >= last) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setI((x) => Math.min(x + 1, last)), delay);
    return () => clearTimeout(t);
  }, [playing, i, last, delay]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;
      if (e.key === "ArrowRight") setI((x) => Math.min(x + 1, last));
      if (e.key === "ArrowLeft") setI((x) => Math.max(x - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  const step = steps[i];
  useEffect(() => {
    const box = codeBox.current;
    const row = box?.querySelector<HTMLElement>(`[data-line="${step?.line}"]`);
    if (box && row) box.scrollTop = Math.max(0, row.offsetTop - box.clientHeight / 2 + row.clientHeight / 2);
  }, [step?.line, i]);

  if (!step) {
    return (
      <Panel>
        <p className="text-sm text-zinc-600">
          {trace.error ? "The code stopped before any line ran." : "Nothing ran."}
        </p>
        <Outcome trace={trace} atEnd />
        <button onClick={onEdit} className="mt-3 text-sm underline">Back to the editor</button>
      </Panel>
    );
  }

  const frames = stacks[i];
  const note = narrate(steps, i, lines);
  const prev = previousVars(steps, i);
  const atEnd = i === last;

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="grid min-h-0 flex-1 gap-3 md:grid-cols-2">
      <div className="flex min-h-0 min-w-0 flex-col">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-medium">Your code</h3>
          <button onClick={onEdit} className="text-sm text-zinc-500 underline-offset-2 hover:underline">
            Edit code
          </button>
        </div>
        <div ref={codeBox} className="relative min-h-0 flex-1 overflow-auto rounded-xl border border-line bg-[#1e1e1e] py-2 font-mono text-[13px] text-[#d4d4d4]">
          {lines.map((text, n) => {
            const active = n + 1 === step.line;
            return (
              <div
                key={n}
                data-line={n + 1}
                className={`flex whitespace-pre px-2 ${active ? "bg-markbg shadow-[inset_3px_0_0_var(--mark)]" : ""}`}
              >
                <span className="w-8 shrink-0 select-none pr-3 text-right text-zinc-400">{n + 1}</span>
                <span className={active ? "font-medium" : ""}>
                  {(colored[n] ?? []).length ? colored[n].map((t, k) => <span key={k} style={t.color ? { color: t.color } : undefined}>{t.text}</span>) : text || " "}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex min-h-0 min-w-0 flex-col">
        <h3 className="mb-2 text-sm font-medium">
          Variables{" "}
          <span className="font-normal text-zinc-500">
            {step.ev === "call" ? `· calling ${step.fn}` : step.ev === "return" ? `· ${step.fn} is returning` : "· next line to run is highlighted"}
          </span>
        </h3>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto">
          {frames.map((f, k) => {
            const top = k === frames.length - 1;
            const compare = top ? prev : undefined;
            const names = Object.keys(f.vars);
            return (
              <div
                key={k}
                className={`rounded-xl border p-3 ${top ? "border-blue bg-panel" : "border-line bg-panel2 opacity-70"}`}
              >
                {frames.length > 1 && <div className="mb-2 font-mono text-xs text-zinc-500">{f.fn}()</div>}
                {names.length === 0 && <div className="text-sm text-zinc-500">No variables yet.</div>}
                <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
                  {names.map((name) => (
                    <div key={name} className="flex flex-col gap-1">
                      <span className="font-mono text-xs text-zinc-500">{name}</span>
                      <Value v={f.vars[name]} prev={compare ? compare[name] : undefined} />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {step.ev === "return" && step.ret && (
            <div className="border border-ok bg-panel2 p-3">
              <div className="mb-1 font-mono text-xs text-ok">returns</div>
              <Value v={step.ret} prev={undefined} />
            </div>
          )}
        </div>
      </div>

      </div>

      <div className="shrink-0">
        <div className="mb-2 rounded-xl border border-line bg-panel2 p-3 text-sm" aria-live="polite">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <span className="font-semibold">What is happening</span>
            {note.src && <code className="font-mono text-[13px] text-mark">{note.src}</code>}
          </div>
          {note.does && <p className="mt-1">{note.does}</p>}
          {note.changes.length > 0 && (
            <p className="mt-1 text-muted">
              Changed by the line before: {note.changes.map((c, k) => <code key={c} className="font-mono text-[13px] text-ink">{k ? " · " : ""}{c}</code>)}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-panel p-2">
          <Btn label="First step" onClick={() => setI(0)}>⏮</Btn>
          <Btn label="Previous step" onClick={() => setI((x) => Math.max(x - 1, 0))}>◀</Btn>
          <Btn
            label={playing ? "Pause" : "Play"}
            onClick={() => {
              if (!playing && i >= last) setI(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? "❚❚" : "▶"}
          </Btn>
          <Btn label="Next step" onClick={() => setI((x) => Math.min(x + 1, last))}>▶▶</Btn>
          <Btn label="Last step" onClick={() => setI(last)}>⏭</Btn>
          <input
            type="range"
            min={0}
            max={last}
            value={i}
            onChange={(e) => setI(Number(e.target.value))}
            className="mx-2 min-w-32 flex-1"
            aria-label="Step"
          />
          <span className="font-mono text-xs text-zinc-500">
            {i + 1} / {steps.length}
          </span>
          <select
            value={delay}
            onChange={(e) => setDelay(Number(e.target.value))}
            className="border border-zinc-300 bg-transparent px-1 py-1 text-xs"
            aria-label="Speed"
          >
            <option value={1400}>Slow</option>
            <option value={700}>Normal</option>
            <option value={250}>Fast</option>
          </select>
        </div>
                <Outcome trace={trace} atEnd={atEnd} />
      </div>
    </div>
  );
}

function Outcome({ trace, atEnd }: { trace: TraceResult; atEnd: boolean }) {
  if (!atEnd) return null;
  return (
    <div className="mt-3 flex flex-col gap-2 text-sm">
      {trace.truncated && (
        <p className="bg-markbg p-2 text-ink">
          Stopped after {trace.steps.length} steps. Is there a loop that never ends? Try a smaller example.
        </p>
      )}
      {trace.error && (
        <p className="border border-bad p-2 text-bad">
          {trace.error.type}: {trace.error.msg}
          {trace.error.line ? ` (line ${trace.error.line})` : ""}
        </p>
      )}
      {trace.result && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-ok bg-panel2 p-2">
          <div className="text-xs font-medium text-ok">Final result</div>
          <Value v={trace.result} prev={trace.result} />
        </div>
      )}
      {trace.stdout && (
        <pre className="overflow-auto  bg-zinc-100 p-2 font-mono text-xs">{trace.stdout}</pre>
      )}
    </div>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="border border-zinc-200 p-4">{children}</div>;
}

function Btn({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="min-w-9 rounded-md border border-line px-2 py-1 text-sm hover:bg-panel2"
    >
      {children}
    </button>
  );
}
