"use client";

import Link from "next/link";
import { useState } from "react";
import Bit from "@/components/learn/Bit";
import Player from "@/components/learn/Player";
import { SKILLS, skillName } from "@/lib/learn/engine";
import { dueIds, type Mode } from "@/lib/learn/progress";
import { lightningItems, reviewItems, weakestSkill, workoutItems } from "@/lib/learn/session";
import { today, useProgress } from "@/lib/learn/store";
import type { Exercise, Skill } from "@/lib/learn/types";

type Live = { mode: Mode; title: string; items: Exercise[]; hue: string };

export default function Review() {
  const p = useProgress();
  const [live, setLive] = useState<Live | null>(null);
  const [skill, setSkill] = useState<Skill | null>(null);
  if (!p) return <div className="grid min-h-[70dvh] place-items-center"><Bit mood="think" /></div>;
  if (live) return <Player {...live} onExit={() => setLive(null)} exitLabel="Back to review" />;

  const due = dueIds(p, today());
  const weak = weakestSkill(p);
  const chosen = skill ?? weak;
  const waiting = Object.values(p.review).filter((r) => r.due > today()).sort((a, b) => a.due.localeCompare(b.due));
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-8 sm:px-6">
      <div><h1 className="text-4xl font-extrabold">Review</h1><p className="mt-1 text-lg text-muted">Short sessions that keep what you learned.</p></div>

      <section className="rise-in flex flex-wrap items-center gap-5 rounded-3xl border border-mark bg-markbg p-5 sm:p-7">
        <Bit mood={due.length ? "happy" : "idle"} size={92} />
        <div className="min-w-52 flex-1">
          <h2 className="text-2xl font-bold">{due.length ? `${due.length} card${due.length > 1 ? "s" : ""} to review` : "Nothing due today"}</h2>
          <p className="text-muted">{due.length ? "Missed questions come back after a day. Each time you get one right, the gap grows: 1, 3, 7, 16, then 35 days." : waiting.length ? `The next cards come back on ${new Date(waiting[0].due + "T12:00").toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" })}.` : "Cards appear here the day after your first lesson."}</p>
        </div>
        <button disabled={!due.length} onClick={() => setLive({ mode: "review", title: "Daily review", items: reviewItems(p, today()), hue: "#ffd43b" })} className="chunk px-7 py-3 text-lg" style={due.length ? ({ "--c": "var(--mark)" } as React.CSSProperties) : undefined}>Review</button>
      </section>

      {p.results.length === 0 ? (
        <p className="rounded-3xl border border-line bg-panel p-6">Workouts open up after the <Link href="/placement" className="font-semibold text-blue underline underline-offset-4">placement test</Link>.</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          <section className="rise-in flex flex-col gap-4 rounded-3xl border border-line bg-panel p-5 sm:p-6" style={{ "--i": 1 } as React.CSSProperties}>
            <div><h2 className="text-2xl font-bold">Weak spot workout</h2><p className="text-muted">Ten questions close to your level. We picked your lowest skill.</p></div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Skill">{SKILLS.map((s) => <button key={s.id} aria-pressed={chosen === s.id} onClick={() => setSkill(s.id)} className={`chunk-ghost px-3 py-1.5 text-sm font-semibold ${chosen === s.id ? "is-picked" : ""}`}>{s.short}{s.id === weak && <span className="text-muted"> (lowest)</span>}</button>)}</div>
            <button onClick={() => setLive({ mode: "workout", title: skillName(chosen), items: workoutItems(p, chosen), hue: "#9d8cff" })} className="chunk mt-auto px-6 py-3">Start workout</button>
          </section>
          <section className="rise-in flex flex-col gap-4 rounded-3xl border border-line bg-panel p-5 sm:p-6" style={{ "--i": 2 } as React.CSSProperties}>
            <div><h2 className="text-2xl font-bold">Lightning round</h2><p className="text-muted">90 seconds of quick questions from everything you have reached. Streaks multiply your points.</p></div>
            <button onClick={() => setLive({ mode: "lightning", title: "Lightning round", items: lightningItems(p), hue: "#ffa94d" })} className="chunk mt-auto px-6 py-3" style={{ "--c": "#ffa94d" } as React.CSSProperties}>Play</button>
          </section>
        </div>
      )}
    </div>
  );
}
