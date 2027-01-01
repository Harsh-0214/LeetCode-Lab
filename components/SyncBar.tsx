"use client";

import Link from "next/link";
import { useEffect } from "react";
import { startSync, syncNow, useSync } from "@/lib/learn/sync";

const LINK = "font-semibold text-ink underline underline-offset-4";

/** Starts saving for the signed-in person. Only visible when they have to sign in again. */
export default function SyncBar() {
  const s = useSync();
  useEffect(() => startSync(), []);
  if (s.state !== "signin") return null;
  return <p role="status" className="border-b border-line bg-markbg px-4 py-2.5 text-center text-sm">{s.message} <Link href="/signin" className={LINK}>Sign in</Link> to keep saving.</p>;
}

/** The same thing with every state, for the profile page. */
export function SyncCard() {
  const s = useSync();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button onClick={() => syncNow()} disabled={s.state === "busy"} className="chunk-ghost px-5 py-2.5 font-bold">{s.state === "busy" ? "Saving…" : "Save now"}</button>
      <span role="status" className={`text-sm ${s.state === "ok" ? "text-ok" : "text-muted"}`}>{s.state === "ok" ? "Everything is saved." : "message" in s ? s.message : ""} {s.state === "signin" && <Link href="/signin?next=/profile" className={LINK}>Sign in</Link>}</span>
    </div>
  );
}
