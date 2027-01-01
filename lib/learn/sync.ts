"use client";

// Keeps the progress in this browser and the copy in the person's account the same.
import { useSyncExternalStore } from "react";
import { account, as, own } from "@/lib/account";
import { merge, parseProgress, type Progress } from "./progress";
import { getProgress, onProgress, setProgress } from "./store";

export type Sync =
  | { state: "off" | "busy" | "ok" }
  | { state: "signin" | "error"; message: string };

let status: Sync = { state: "off" };
const listeners = new Set<() => void>();
const set = (s: Sync) => { status = s; listeners.forEach((f) => f()); };
const OFF: Sync = { state: "off" };
export const useSync = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => status, () => OFF);

/** What counts as a change worth saving. Settings and a half-finished test travel along with the next one. */
function print(p: Progress) {
  const sort = (x: unknown): unknown => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, sort(v)])) : Array.isArray(x) ? x.map(sort) : x);
  return JSON.stringify(sort({ ...p, test: null, goal: 0, sound: true }));
}

class Stop extends Error {
  constructor(public to: Sync) { super(); }
}
async function call(path: string, init: RequestInit = {}) {
  const res = await fetch(path, { ...init, headers: { "Content-Type": "application/json", ...as() } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Stop({ state: data.signin ? "signin" : "error", message: data.error ?? "Could not reach the site." });
  return data;
}

const SYNCED = "ll:synced";
let savedPrint = "";
let running: Promise<void> | null = null;

/** Fetch the saved copy, combine both, and save the result if it is new. */
async function round() {
  set({ state: "busy" });
  try {
    const data = await call("/api/progress");
    const saved = data.progress ? parseProgress(data.progress) : null;
    if (data.progress && !saved) throw new Stop({ state: "error", message: "Your saved progress could not be read, so it was left alone." });
    let mine = getProgress();
    if (saved) {
      // This browser never synced, so it knows nothing of an earlier "delete everything": keep both sides.
      if (!localStorage.getItem(own(SYNCED))) mine = { ...mine, born: saved.born };
      // A browser with nothing in it also takes over the settings.
      mine = Object.keys(mine.days).length ? merge(mine, saved) : merge(saved, mine);
      if (print(mine) !== print(getProgress())) setProgress(mine);
    }
    if (!saved || print(mine) !== print(saved)) await call("/api/progress", { method: "PUT", body: JSON.stringify(mine) });
    savedPrint = print(mine);
    localStorage.setItem(own(SYNCED), "1");
    set({ state: "ok" });
  } catch (e) {
    set(e instanceof Stop ? e.to : { state: "error", message: "Could not reach the site. Your progress is safe in this browser." });
  }
}
export const syncNow = (): Promise<void> => (running ??= round().finally(() => { running = null; }));

const WAIT = 15_000;
let started = false;
/** Runs once per page load: sync now, and again shortly after each finished lesson. */
export function startSync() {
  if (started || !account()) return;
  started = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const pending = () => (status.state === "ok" || status.state === "error") && print(getProgress()) !== savedPrint;
  const go = () => { clearTimeout(timer); if (pending()) void syncNow(); };
  onProgress(() => { clearTimeout(timer); timer = setTimeout(go, WAIT); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") go(); });
  void syncNow();
}
