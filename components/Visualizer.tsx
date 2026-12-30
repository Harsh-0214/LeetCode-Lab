"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Value from "@/components/Value";
import type { Snap, Step, TraceResult } from "@/lib/trace-types";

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
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {trace.error ? "The code stopped before any line ran." : "Nothing ran."}
        </p>
        <Outcome trace={trace} atEnd />
        <button onClick={onEdit} className="mt-3 text-sm underline">Back to the editor</button>
      </Panel>
    );
  }

  const frames = stacks[i];
  const prev = previousVars(steps, i);
  const atEnd = i === last;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="min-w-0">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-medium">Your code</h3>
          <button onClick={onEdit} className="text-sm text-zinc-500 underline-offset-2 hover:underline">
            Edit code
          </button>
        </div>
        <div ref={codeBox} className="relative max-h-[28rem] overflow-auto rounded-lg border border-zinc-200 bg-white py-2 font-mono text-[13px] dark:border-zinc-800 dark:bg-zinc-900">
          {lines.map((text, n) => {
            const active = n + 1 === step.line;
            return (
              <div
                key={n}
                data-line={n + 1}
                className={`flex whitespace-pre px-2 ${active ? "bg-indigo-100 dark:bg-indigo-500/25" : ""}`}
              >
                <span className="w-8 shrink-0 select-none pr-3 text-right text-zinc-400">{n + 1}</span>
                <span className={active ? "font-medium" : ""}>{text || " "}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="min-w-0">
        <h3 className="mb-2 text-sm font-medium">
          Variables{" "}
          <span className="font-normal text-zinc-500">
            {step.ev === "call" ? `· calling ${step.fn}` : step.ev === "return" ? `· ${step.fn} is returning` : "· next line to run is highlighted"}
          </span>
        </h3>
        <div className="flex max-h-[28rem] flex-col gap-3 overflow-auto">
          {frames.map((f, k) => {
            const top = k === frames.length - 1;
            const compare = top ? prev : undefined;
            const names = Object.keys(f.vars);
            return (
              <div
                key={k}
                className={`rounded-lg border p-3 ${top ? "border-indigo-300 bg-white dark:border-indigo-500/50 dark:bg-zinc-900" : "border-zinc-200 bg-zinc-50 opacity-70 dark:border-zinc-800 dark:bg-zinc-900/50"}`}
              >
                {frames.length > 1 && <div className="mb-2 font-mono text-xs text-zinc-500">{f.fn}()</div>}
                {names.length === 0 && <div className="text-sm text-zinc-500">No variables yet.</div>}
                <div className="flex flex-col gap-3">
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
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-500/40 dark:bg-emerald-500/10">
              <div className="mb-1 font-mono text-xs text-emerald-700 dark:text-emerald-300">returns</div>
              <Value v={step.ret} prev={undefined} />
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-900">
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
            className="rounded-md border border-zinc-300 bg-transparent px-1 py-1 text-xs dark:border-zinc-700"
            aria-label="Speed"
          >
            <option value={1400}>Slow</option>
            <option value={700}>Normal</option>
            <option value={250}>Fast</option>
          </select>
        </div>
        <p className="mt-1 text-xs text-zinc-500">Tip: use the left and right arrow keys to step.</p>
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
        <p className="rounded-md bg-amber-100 p-2 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200">
          Stopped after {trace.steps.length} steps. Is there a loop that never ends? Try a smaller example.
        </p>
      )}
      {trace.error && (
        <p className="rounded-md bg-red-100 p-2 text-red-900 dark:bg-red-500/15 dark:text-red-200">
          {trace.error.type}: {trace.error.msg}
          {trace.error.line ? ` (line ${trace.error.line})` : ""}
        </p>
      )}
      {trace.result && (
        <div className="rounded-md border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-500/40 dark:bg-emerald-500/10">
          <div className="mb-1 text-xs font-medium text-emerald-800 dark:text-emerald-300">Final result</div>
          <Value v={trace.result} prev={trace.result} />
        </div>
      )}
      {trace.stdout && (
        <pre className="overflow-auto rounded-md bg-zinc-100 p-2 font-mono text-xs dark:bg-zinc-900">{trace.stdout}</pre>
      )}
    </div>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">{children}</div>;
}

function Btn({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="min-w-9 rounded-md border border-zinc-300 px-2 py-1 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
    >
      {children}
    </button>
  );
}
