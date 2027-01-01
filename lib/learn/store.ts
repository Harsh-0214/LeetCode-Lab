"use client";

// Progress lives in this browser. Every screen reads the same copy, and other tabs are kept in step.
import { useSyncExternalStore } from "react";
import { dayKey, empty, parseProgress, type Progress } from "./progress";

const KEY = "ll:progress";
let cache: Progress | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());

function read(): Progress {
  try {
    return parseProgress(JSON.parse(localStorage.getItem(KEY) ?? "null")) ?? empty();
  } catch {
    return empty();
  }
}

export const getProgress = (): Progress => (cache ??= read());

export function setProgress(p: Progress) {
  cache = p;
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* storage is full or blocked: keep going in memory */
  }
  tell();
}
export const updateProgress = (f: (p: Progress) => Progress) => setProgress(f(getProgress()));
export const today = () => dayKey(new Date());

function subscribe(f: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = null;
    tell();
  };
  listeners.add(f);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(f);
    window.removeEventListener("storage", onStorage);
  };
}

/** null while the page is still being drawn by the server, where there is no saved progress. */
export const useProgress = (): Progress | null => useSyncExternalStore(subscribe, getProgress, () => null);
