"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Visualizer from "@/components/Visualizer";
import type { TraceResult } from "@/lib/trace-types";

type Props = {
  number: number;
  title: string;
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

export default function Workspace({ number, title, example, signedIn, alreadySaved }: Props) {
  const storageKey = `ll:code:${number}`;
  const [code, setCode] = useState(STARTER);
  const [mode, setMode] = useState<"write" | "visualize">("write");
  const [info, setInfo] = useState<Info | null>(null);
  const [argText, setArgText] = useState<string[]>([]);
  const [python, setPython] = useState<"loading" | "ready" | "failed">("loading");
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
    const w = new Worker("/pyodide-worker.js");
    w.onmessage = (e: MessageEvent) => {
      const d = e.data;
      if (d.type === "ready") return setPython("ready");
      if (d.type === "load-error") return setPython("failed");
      const p = pending.current.get(d.id);
      if (!p) return;
      pending.current.delete(d.id);
      if (p.timer) clearTimeout(p.timer);
      if (d.ok) p.resolve(d.result);
      else p.reject(new Error(d.error));
    };
    w.onerror = () => setPython("failed");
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

  const tab = (m: "write" | "visualize", label: string, disabled = false) => (
    <button
      onClick={() => setMode(m)}
      disabled={disabled}
      className={`rounded-md px-3 py-1.5 text-sm ${mode === m ? "bg-foreground text-background" : "text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800"}`}
    >
      {label}
    </button>
  );

  return (
    <section aria-label={`Workspace for ${title}`} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1">
          {tab("write", "Write")}
          {tab("visualize", "Visualize", !trace)}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-zinc-500">
            {python === "loading" && "Loading Python (first time only)…"}
            {python === "ready" && "Python ready"}
            {python === "failed" && "Python failed to load. Refresh the page."}
          </span>
          <button
            onClick={run}
            disabled={running || python !== "ready"}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {running ? "Running…" : "Run and visualize"}
          </button>
          <button
            onClick={saveToGitHub}
            disabled={!signedIn || save.state === "saving"}
            title={signedIn ? "Commit this file to your GitHub repo" : "Sign in with GitHub first"}
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            {save.state === "saving" ? "Saving…" : "Save to GitHub"}
          </button>
        </div>
      </div>

      {!signedIn && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          <a href="/api/auth/login" className="underline">Sign in with GitHub</a> to save solutions to your repo. You can still run and visualize without signing in.
        </p>
      )}
      {save.state !== "idle" && save.state !== "saving" && (
        <p className={`text-sm ${save.state === "error" ? "text-red-600 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}`}>
          {save.message}{" "}
          {save.url && (
            <a href={save.url} target="_blank" rel="noreferrer" className="underline">
              View on GitHub
            </a>
          )}
        </p>
      )}
      {problem && (
        <p role="alert" className="rounded-md bg-red-100 p-2 text-sm text-red-900 dark:bg-red-500/15 dark:text-red-200">
          {problem}
        </p>
      )}

      {mode === "write" || !trace ? (
        <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <label className="flex min-w-0 flex-col gap-1">
            <span className="text-sm font-medium">Your solution (Python)</span>
            <textarea
              value={code}
              onChange={(e) => onCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Tab" && !e.shiftKey) {
                  e.preventDefault();
                  const t = e.currentTarget;
                  const { selectionStart: a, selectionEnd: b } = t;
                  const next = t.value.slice(0, a) + "    " + t.value.slice(b);
                  onCode(next);
                  requestAnimationFrame(() => t.setSelectionRange(a + 4, a + 4));
                }
              }}
              spellCheck={false}
              className="min-h-96 w-full resize-y rounded-lg border border-zinc-300 bg-white p-3 font-mono text-[13px] leading-relaxed dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium">Example input</h3>
            {info && !info.ok && <p className="text-sm text-red-600 dark:text-red-400">{info.error}</p>}
            {info?.ok && info.params.length === 0 && <p className="text-sm text-zinc-500">This function takes no inputs.</p>}
            {info?.ok &&
              info.params.map((p, k) => (
                <label key={p} className="flex flex-col gap-1">
                  <span className="font-mono text-xs text-zinc-500">{p}</span>
                  <textarea
                    value={argText[k] ?? ""}
                    onChange={(e) => setArgText((prev) => prev.map((x, j) => (j === k ? e.target.value : x)))}
                    rows={2}
                    spellCheck={false}
                    className="w-full rounded-md border border-zinc-300 bg-white p-2 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </label>
              ))}
            {!info && <p className="text-sm text-zinc-500">Inputs appear once Python has loaded.</p>}
            <p className="text-xs text-zinc-500">
              Inputs are JSON: <code>[1, 2, 3]</code>, <code>&quot;abc&quot;</code>, <code>5</code>. Keep the example small so the animation stays short.
              {!example && " There is no ready-made example for this problem yet, so type your own."}
            </p>
          </div>
        </div>
      ) : (
        <Visualizer code={trace.code} trace={trace.data} onEdit={() => setMode("write")} />
      )}
    </section>
  );
}
