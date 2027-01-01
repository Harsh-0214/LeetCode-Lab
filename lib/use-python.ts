"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void; timer?: ReturnType<typeof setTimeout> };

/** Python in a Web Worker. A program that never ends is stopped by replacing the worker. */
export function usePython() {
  const [python, setPython] = useState<"loading" | "ready" | "failed">("loading");
  const [pyError, setPyError] = useState("");
  const worker = useRef<Worker | null>(null);
  const pending = useRef(new Map<number, Pending>());
  const nextId = useRef(1);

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
    // eslint-disable-next-line react-hooks/set-state-in-effect -- starting the worker resets its status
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

  return { python, pyError, ask };
}
