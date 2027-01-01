"use client";

import { useState } from "react";
import { merge, parseProgress, type Progress } from "@/lib/learn/progress";
import { getProgress, setProgress } from "@/lib/learn/store";

async function load(): Promise<Progress | null> {
  const res = await fetch("/api/progress");
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Could not reach GitHub.");
  return parseProgress(data.progress);
}
const message = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");

/** Fetch the saved copy, combine it with this browser, and save the result. Nothing is lost on either side. */
export function BackupButton() {
  const [s, setS] = useState<{ busy?: boolean; ok?: string; bad?: string }>({});
  async function sync() {
    setS({ busy: true });
    try {
      const saved = await load();
      if (saved) setProgress(merge(getProgress(), saved));
      const res = await fetch("/api/progress", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(getProgress()) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not save.");
      setS({ ok: "Backed up to GitHub." });
    } catch (e) {
      setS({ bad: message(e) });
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button onClick={sync} disabled={s.busy} className="chunk px-5 py-2.5">{s.busy ? "Syncing…" : "Back up and sync"}</button>
      <span role="status" className={`text-sm ${s.bad ? "text-bad" : "text-ok"}`}>{s.bad ?? s.ok}</span>
    </div>
  );
}

export function RestoreButton() {
  const [s, setS] = useState<{ busy?: boolean; note?: string }>({});
  async function restore() {
    setS({ busy: true });
    try {
      const saved = await load();
      if (!saved) return setS({ note: "There is no backup in your GitHub repo yet." });
      setProgress(merge(getProgress(), saved));
    } catch (e) {
      setS({ note: message(e) });
    }
  }
  return (
    <p className="text-sm text-muted">
      Played on another device? <button onClick={restore} disabled={s.busy} className="font-semibold text-ink underline underline-offset-4">{s.busy ? "Looking…" : "Restore my progress"}</button> <span role="status">{s.note}</span>
    </p>
  );
}
