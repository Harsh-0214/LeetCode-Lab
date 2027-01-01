"use client";

// Progress lives in this browser, one copy per account (sync.ts also saves it to the account). Every screen reads the same copy, and other tabs are kept in step.
import { useSyncExternalStore } from "react";
import { account, own } from "@/lib/account";
import { dayKey, empty, merge, parseProgress, type Progress } from "./progress";

const KEY = "ll:progress";
let cache: Progress | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());

const load = (key: string) => parseProgress(JSON.parse(localStorage.getItem(key) ?? "null"));

function read(): Progress {
  try {
    const mine = load(own(KEY));
    const guest = account() ? load(KEY) : null;
    if (!guest) return mine ?? empty();
    // Played before signing in: it now belongs to this account.
    const both = mine ? merge(mine, { ...guest, born: mine.born }) : guest;
    localStorage.setItem(own(KEY), JSON.stringify(both));
    localStorage.removeItem(KEY);
    return both;
  } catch {
    return empty();
  }
}

export const getProgress = (): Progress => (cache ??= read());

export function setProgress(p: Progress) {
  cache = p;
  try {
    localStorage.setItem(own(KEY), JSON.stringify(p));
  } catch {
    /* storage is full or blocked: keep going in memory */
  }
  tell();
}
export const updateProgress = (f: (p: Progress) => Progress) => setProgress(f(getProgress()));
/** Calls back on every change made in this tab. */
export const onProgress = (f: () => void) => void listeners.add(f);
export const today = () => dayKey(new Date());

function subscribe(f: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== own(KEY)) return;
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
