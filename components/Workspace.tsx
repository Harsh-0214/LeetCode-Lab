"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import InterviewTimer from "@/components/InterviewTimer";
import Visualizer from "@/components/Visualizer";
import { fmt, matchesExpected } from "@/lib/format";
import { tokenize } from "@/lib/highlight";
import type { TraceResult } from "@/lib/trace-types";

type Props = {
  number: number;
  title: string;
  description: React.ReactNode;
  ladder: { title: string; body: string; code?: string }[];
  expected: string | null;
  unordered: boolean;
  example: unknown[] | null;
  signedIn: boolean;
  alreadySaved: boolean;
};

type Info = { ok: true; kind: string; name: string; params: string[] } | { ok: false; error: string };
type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void; timer?: ReturnType<typeof setTimeout> };

const STARTER = `class Solution:
    def solve(self, nums):
        # Write your solution here
        pass
`;

export default function Workspace({ number, title, description, ladder, expected, unordered, example, signedIn, alreadySaved }: Props) {
  const [shown, setShown] = useState(0);
  const [left, setLeft] = useState<"description" | "hint">("description");
  const gutter = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLPreElement>(null);
  const storageKey = `ll:code:${number}`;
  const [code, setCode] = useState(STARTER);
  const [mode, setMode] = useState<"write" | "visualize">("write");
  const [info, setInfo] = useState<Info | null>(null);
  const [argText, setArgText] = useState<string[]>([]);
  const [python, setPython] = useState<"loading" | "ready" | "failed">("loading");
  const [pyError, setPyError] = useState("");
  const [running, setRunning] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [trace, setTrace] = useState<{ data: TraceResult; code: string } | null>(null);
  const [save, setSave] = useState<{ state: "idle" | "saving" | "ok" | "error"; message?: string; url?: string }>({
    state: alreadySaved ? "ok" : "idle",
    message: alreadySaved ? "A file for this problem is already in your repo." : undefined,
  });

  const worker = useRef<Worker | null>(null);
  const pending = useRef(new Map<number, Pending>());
  const nextId = useRef(1);
  const paramsKey = useRef("");

  // Load the saved draft after the first render (localStorage only exists in the browser).
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) setCode(saved);
  }, [storageKey]);

  const startWorker = useCallback(() => {
    worker.current?.terminate();
    setPython("loading");
    const w = new Worker("/pyodide-worker.js", { type: "module" });
    w.onmessage = (e: MessageEvent) => {
      const d = e.data;
      if (d.type === "ready") return setPython("ready");
      if (d.type === "load-error") {
        setPyError(String(d.error ?? ""));
        return setPython("failed");
      }
      const p = pending.current.get(d.id);
      if (!p) return;
      pending.current.delete(d.id);
      if (p.timer) clearTimeout(p.timer);
      if (d.ok) p.resolve(d.result);
      else p.reject(new Error(d.error));
    };
    w.onerror = (e) => {
      setPyError(e.message || "worker error");
      setPython("failed");
    };
    worker.current = w;
  }, []);

  useEffect(() => {
    startWorker();
    const map = pending.current;
    return () => {
      worker.current?.terminate();
      map.clear();
    };
  }, [startWorker]);

  const ask = useCallback(
    (message: Record<string, unknown>, timeoutMs: number) =>
      new Promise<unknown>((resolve, reject) => {
        const w = worker.current;
        if (!w) return reject(new Error("Python is not ready yet."));
        const id = nextId.current++;
        const timer = setTimeout(() => {
          pending.current.delete(id);
          startWorker(); // the only way to stop code that never ends
          reject(new Error("Stopped after 10 seconds. Is there a loop that never ends?"));
        }, timeoutMs);
        pending.current.set(id, { resolve, reject, timer });
        w.postMessage({ id, ...message });
      }),
    [startWorker],
  );

  // Work out the function name and parameters whenever the code changes.
  useEffect(() => {
    if (python !== "ready") return;
    const t = setTimeout(async () => {
      try {
        const result = (await ask({ kind: "inspect", code }, 8000)) as Info;
        setInfo(result);
        if (result.ok) {
          const key = result.params.join(",");
          if (key !== paramsKey.current) {
            paramsKey.current = key;
            const fits = example && example.length === result.params.length;
            setArgText(result.params.map((_, k) => (fits ? JSON.stringify(example[k]) : "")));
          }
        }
      } catch {
        /* a newer request replaced this one */
      }
    }, 400);
    return () => clearTimeout(t);
  }, [code, python, ask, example]);

  const onCode = (value: string) => {
    setCode(value);
    localStorage.setItem(storageKey, value);
    setSave((s) => (s.state === "saving" ? s : { state: "idle" }));
  };

  async function run() {
    setProblem(null);
    if (!info || !info.ok) {
      setProblem(info && !info.ok ? info.error : "Write a function first.");
      return;
    }
    const args: unknown[] = [];
    for (let k = 0; k < info.params.length; k++) {
      try {
        args.push(JSON.parse(argText[k] ?? ""));
      } catch {
        setProblem(`The input for "${info.params[k]}" is not valid. Use JSON: [1, 2, 3], "abc", 5, true or null.`);
        return;
      }
    }
    setRunning(true);
    try {
      const data = (await ask({ kind: "run", code, argsJson: JSON.stringify(args), maxSteps: 3000 }, 10000)) as TraceResult;
      if (data.steps.length === 0 && data.error) {
        setProblem(`${data.error.type}: ${data.error.msg}`);
      } else {
        setTrace({ data, code });
        setMode("visualize");
      }
    } catch (e) {
      setProblem(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setRunning(false);
    }
  }

  async function saveToGitHub() {
    setSave({ state: "saving" });
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed.");
      setSave({
        state: "ok",
        url: data.url,
        message: data.updated ? "Updated in your GitHub repo." : "Saved to your GitHub repo.",
      });
    } catch (e) {
      setSave({ state: "error", message: e instanceof Error ? e.message : "Save failed." });
    }
  }

  const tab = (active: boolean, label: string, onClick: () => void, disabled = false) => (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`border-b-2 px-3 py-2.5 text-sm font-semibold ${active ? "border-blue text-ink" : "border-transparent text-muted hover:text-ink disabled:opacity-40"}`}
    >
      {label}
    </button>
  );
  const lineCount = code.split("\n").length;
  const verdict = trace
    ? {
        got: trace.data.result ? fmt(trace.data.result) : trace.data.error ? "(it crashed, see the steps)" : "None",
        want: expected,
        ok: trace.data.result && expected ? matchesExpected(trace.data.result, expected, unordered) : null,
      }
    : null;

  return (
    <section
      aria-label={`Workspace for ${title}`}
      className={`grid min-h-[calc(100dvh-3.6rem)] gap-2 p-2 lg:h-[calc(100dvh-3.6rem)] ${mode === "visualize" && trace ? "lg:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)]" : "lg:grid-cols-2"}`}
    >
      {/* Left: the problem */}
      <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-panel">
        <div className="flex border-b border-line px-2">
          {tab(left === "description", "Description", () => setLeft("description"))}
          {tab(left === "hint", "Hints", () => setLeft("hint"))}
        </div>
        <div className="min-h-0 flex-1 overflow-auto p-5">
          {left === "description" ? (
            description
          ) : (
            <div className="flex max-w-prose flex-col gap-4">
              <p className="text-sm text-muted">
                Try for 10 minutes first. Then open one hint at a time. Each one gives away a little more, so stop as soon as you can continue on your own.
              </p>
              {ladder.slice(0, shown).map((h, k) => (
                <div key={h.title} className="rounded-xl border border-line bg-panel2 p-4">
                  <p className="mb-1 text-sm font-semibold">Hint {k + 1}: {h.title}</p>
                  <p className="whitespace-pre-line text-sm leading-relaxed">{h.body}</p>
                  {h.code && <pre className="mt-2 overflow-auto rounded-lg bg-[#10121a] p-3 font-mono text-xs">{h.code}</pre>}
                </div>
              ))}
              {shown < ladder.length ? (
                <button onClick={() => setShown(shown + 1)} className="self-start rounded-lg border border-line px-4 py-2 text-sm font-semibold hover:bg-panel2">
                  {shown === 0 ? "Show the first hint" : `Show hint ${shown + 1}: ${ladder[shown].title}`}
                </button>
              ) : (
                <p className="text-sm text-muted">That is every hint. After you solve it, rewrite the solution from memory tomorrow.</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: editor, results, visualizer */}
      <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-panel">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-2">
          <div className="flex">
            {tab(mode === "write", "Code", () => setMode("write"))}
            {tab(mode === "visualize" && !!trace, "Visualize", () => setMode("visualize"), !trace)}
          </div>
          <div className="flex flex-wrap items-center gap-2 py-1.5">
            <InterviewTimer />
            <span className="mr-1 text-xs text-muted">
              {python === "loading" && "Loading Python…"}
              {python === "ready" && "Python ready"}
              {python === "failed" && `Python failed to load${pyError ? `: ${pyError.slice(0, 120)}` : ""}. Refresh to retry.`}
            </span>
            <button
              onClick={run}
              disabled={running || python !== "ready"}
              className="rounded-lg bg-blue px-3.5 py-1.5 text-sm font-semibold text-[#0c0d12] hover:brightness-110 disabled:opacity-50"
            >
              {running ? "Running…" : "Run and visualize"}
            </button>
            <button
              onClick={saveToGitHub}
              disabled={!signedIn || save.state === "saving"}
              title={signedIn ? "Commit this file to your GitHub repo" : "Sign in with GitHub first"}
              className="rounded-lg border border-line px-3.5 py-1.5 text-sm font-semibold hover:bg-panel2 disabled:opacity-50"
            >
              {save.state === "saving" ? "Saving…" : "Save to GitHub"}
            </button>
          </div>
        </div>

        <div className={`min-h-0 flex-1 ${mode === "visualize" && trace ? "flex flex-col overflow-hidden" : "overflow-auto"}`}>
          {(!signedIn || save.state === "ok" || save.state === "error" || problem) && (
            <div className="flex shrink-0 flex-col gap-1 border-b border-line p-3 text-sm">
              {!signedIn && (
                <p className="text-muted">
                  <a href="/api/auth/login" className="underline">Sign in with GitHub</a> to save. Running and visualizing works without it.
                </p>
              )}
              {(save.state === "ok" || save.state === "error") && (
                <p className={save.state === "error" ? "text-bad" : "text-ok"}>
                  {save.message}{" "}
                  {save.url && <a href={save.url} target="_blank" rel="noreferrer" className="underline">View on GitHub</a>}
                </p>
              )}
              {problem && <p role="alert" className="text-bad">{problem}</p>}
            </div>
          )}

          {mode === "write" || !trace ? (
            <div className="flex flex-col">
              <label className="flex flex-col">
                <span className="sr-only">Your solution in Python</span>
                <div className="flex min-h-80 font-mono text-[13px] leading-6">
                  <div
                    ref={gutter}
                    aria-hidden
                    className="w-11 shrink-0 select-none overflow-hidden border-r border-line bg-[#1e1e1e] py-3 pr-2 text-right text-[#858585]"
                  >
                    {Array.from({ length: Math.max(lineCount, 14) }, (_, k) => (
                      <div key={k}>{k + 1}</div>
                    ))}
                  </div>
                  <div className="relative min-w-0 flex-1 bg-[#1e1e1e]">
                    <pre
                      ref={overlay}
                      aria-hidden
                      className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre py-3 pl-3 pr-3 text-[#d4d4d4] [font:inherit]"
                    >
                      {tokenize(code).map((t, k) => (
                        <span key={k} style={t.color ? { color: t.color } : undefined}>{t.text}</span>
                      ))}
                      {"\n "}
                    </pre>
                    <textarea
                      value={code}
                      onChange={(e) => onCode(e.target.value)}
                      onScroll={(e) => {
                        if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
                        if (overlay.current) {
                          overlay.current.scrollTop = e.currentTarget.scrollTop;
                          overlay.current.scrollLeft = e.currentTarget.scrollLeft;
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Tab" && !e.shiftKey) {
                          e.preventDefault();
                          const t = e.currentTarget;
                          const { selectionStart: a, selectionEnd: b } = t;
                          onCode(t.value.slice(0, a) + "    " + t.value.slice(b));
                          requestAnimationFrame(() => t.setSelectionRange(a + 4, a + 4));
                        }
                      }}
                      spellCheck={false}
                      wrap="off"
                      rows={Math.max(lineCount, 14)}
                      className="relative block w-full min-w-0 resize-none overflow-auto whitespace-pre bg-transparent py-3 pl-3 pr-3 text-transparent caret-white outline-none selection:bg-[#264f78]"
                    />
                  </div>
                </div>
              </label>

              <div className="border-t border-line p-4">
                <h3 className="mb-2 text-sm font-semibold">Test input</h3>
                {info && !info.ok && <p className="text-sm text-bad">{info.error}</p>}
                {info?.ok && info.params.length === 0 && <p className="text-sm text-muted">This function takes no inputs.</p>}
                <div className="grid gap-3 sm:grid-cols-2">
                  {info?.ok &&
                    info.params.map((p, k) => (
                      <label key={p} className="flex flex-col gap-1">
                        <span className="font-mono text-xs text-muted">{p} =</span>
                        <textarea
                          value={argText[k] ?? ""}
                          onChange={(e) => setArgText((prev) => prev.map((x, j) => (j === k ? e.target.value : x)))}
                          rows={2}
                          spellCheck={false}
                          className="w-full rounded-lg border border-line bg-panel2 p-2 font-mono text-xs"
                        />
                      </label>
                    ))}
                </div>
                {!info && <p className="text-sm text-muted">Inputs appear once Python has loaded.</p>}
                <p className="mt-2 text-xs text-muted">
                  Inputs are JSON: <code>[1, 2, 3]</code>, <code>&quot;abc&quot;</code>, <code>5</code>. Keep them small so the playback stays short.
                  {!example && " There is no ready-made example for this problem yet, so type your own."}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col p-3">
              {verdict && (
                <div className={`mb-3 flex shrink-0 flex-wrap items-baseline gap-x-4 gap-y-1 rounded-xl border px-3 py-2 text-sm ${verdict.ok === true ? "border-ok" : verdict.ok === false ? "border-bad" : "border-line"}`}>
                  <span className={`font-semibold ${verdict.ok === true ? "text-ok" : verdict.ok === false ? "text-bad" : ""}`}>
                    {verdict.ok === true && "Matches the example answer"}
                    {verdict.ok === false && "Does not match the example answer"}
                    {verdict.ok === null && "Result"}
                  </span>
                  <span className="font-mono text-[13px]"><span className="text-muted">output </span>{verdict.got}</span>
                  {verdict.want && <span className="font-mono text-[13px]"><span className="text-muted">expected </span>{verdict.want}</span>}
                  <span className="text-xs text-muted">
                    {verdict.ok === false ? "Some problems accept several answers. Step through to see where yours goes differently." : "One example is not proof. Try an edge case too."}
                  </span>
                </div>
              )}
              <div className="min-h-0 flex-1">
              <Visualizer code={trace.code} trace={trace.data} onEdit={() => setMode("write")} />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
