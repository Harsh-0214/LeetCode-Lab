"use client";

import Link from "next/link";
import { useState } from "react";
import { SyncCard } from "@/components/SyncBar";
import { syncNow } from "@/lib/learn/sync";
import Bit from "@/components/learn/Bit";
import { Ask, CountUp } from "@/components/learn/bits";
import { GoalPicker } from "@/components/learn/Placement";
import { Radar, ScoreCard, SkillBars } from "@/components/learn/ResultView";
import { clearDrafts } from "@/components/learn/CodeTask";
import { LEVELS } from "@/lib/learn/engine";
import { masteredCount } from "@/lib/learn/mastery";
import { BADGES, addDays, empty, liveStreak, taken, totalXp, type Progress } from "@/lib/learn/progress";
import { play } from "@/lib/learn/sound";
import { setProgress, today, updateProgress, useProgress } from "@/lib/learn/store";

const card = "rounded-3xl border border-line bg-panel p-5 sm:p-7";

export default function Profile({ login }: { login: string | null }) {
  const p = useProgress();
  const [reset, setReset] = useState(false);
  if (!p) return <div className="grid min-h-[70dvh] place-items-center"><Bit mood="think" /></div>;
  const r = p.results.at(-1);
  const tests = taken(p);
  const stats: [string, number][] = [["Total XP", totalXp(p)], ["Day streak", liveStreak(p, today())], ["Units mastered", masteredCount(p)], ["Bosses beaten", Object.keys(p.bosses).length], ["Problems solved", Object.keys(p.solved).length]];
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-8 sm:px-6">
      <h1 className="text-4xl font-extrabold">{login ?? "Your profile"}</h1>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stats.map(([k, v], i) => <div key={k} className="rise-in flex flex-col-reverse rounded-2xl border border-line bg-panel p-4" style={{ "--i": i } as React.CSSProperties}><dt className="text-sm text-muted">{k}</dt><dd className="font-display text-3xl font-extrabold"><CountUp to={v} /></dd></div>)}
      </dl>
      {r && tests.length > 0 ? (
        <>
          <ScoreCard r={r} />
          <div className={`${card} grid items-center gap-6 md:grid-cols-2`}><div className="grid place-items-center"><Radar r={r} before={tests.at(-2)} /></div><SkillBars r={r} /></div>
        </>
      ) : null}
      <section className={`${card} flex flex-wrap items-center justify-between gap-4`}>
        <div className="min-w-52 flex-1">
          <h2 className="text-2xl font-bold">{tests.length ? "Ready to move up?" : "You have not been tested yet"}</h2>
          <p className="text-muted">{tests.length ? "Your level only changes when you show it. Take the promotion test after a few more units." : "Find out your level. It does not change your path."}</p>
          {tests.length > 1 && <ol className="mt-3 flex flex-wrap gap-2 text-sm" aria-label="Past results">{tests.slice(-6).map((t) => <li key={t.at} className="rounded-lg bg-panel2 px-3 py-1.5"><b>{t.score}</b> {LEVELS[t.level].name} <span className="text-muted">{new Date(t.at).toLocaleDateString("en", { month: "short", day: "numeric" })}</span></li>)}</ol>}
        </div>
        <Link href="/placement" className="chunk px-6 py-3">{tests.length ? "Promotion test" : "Find my level"}</Link>
      </section>
      <section className={card}><h2 className="mb-4 text-2xl font-bold">Last 15 weeks</h2><Heat p={p} /></section>
      <section className={card}>
        <h2 className="mb-4 text-2xl font-bold">Badges <span className="text-base font-semibold text-muted">{Object.keys(p.badges).length} of {BADGES.length}</span></h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {BADGES.map((b) => {
            const got = !!p.badges[b.id];
            return <li key={b.id} className={`flex flex-col items-center gap-1.5 rounded-2xl border p-4 text-center ${got ? "border-mark bg-markbg" : "border-line"}`}><span aria-hidden className={`grid size-12 place-items-center rounded-full font-display text-lg font-extrabold ${got ? "bg-mark text-[#0c0d12]" : "bg-panel2 text-muted"}`}>{b.icon}</span><b className={got ? "" : "text-muted"}>{b.name}</b><span className="text-xs text-muted">{b.how}{got && <span className="sr-only">, earned</span>}</span></li>;
          })}
        </ul>
      </section>
      <section className={`${card} flex flex-col gap-6`}>
        <h2 className="text-2xl font-bold">Settings</h2>
        <GoalPicker />
        <label className="flex items-center gap-3"><input type="checkbox" checked={p.sound} onChange={(e) => { updateProgress((x) => ({ ...x, sound: e.target.checked })); play("right"); }} className="size-5 accent-[var(--blue)]" /> Sounds</label>
        <div>
          <h3 className="font-semibold">Saving</h3>
          <p className="mb-3 text-sm text-muted">{login ? <>Signed in as <b className="text-ink">{login}</b>. Your progress saves by itself after each lesson and is there on every device you sign in on.</> : <>Your progress is only in this browser. <Link href="/signin?next=/profile" className="text-ink underline underline-offset-4">Sign in with GitHub</Link> to keep it and use it on other devices.</>}</p>
          {login && <SyncCard />}
        </div>
        <button onClick={() => setReset(true)} className="self-start rounded-lg text-sm font-semibold text-bad underline-offset-4 hover:underline">Delete all my progress</button>
      </section>
      {reset && <Ask title="Delete everything?" body={`Your level, streak, XP and badges will be gone${login ? ", also on your other devices. Your saved solutions stay." : "."}`} yes="Delete it all" no="Keep my progress" onYes={() => { setProgress({ ...empty(), born: login ? new Date().toISOString() : "" }); clearDrafts(); setReset(false); if (login) void syncNow(); }} onNo={() => setReset(false)} />}
    </div>
  );
}

/** One square per day, a column per week, like the chart on GitHub. */
function Heat({ p }: { p: Progress }) {
  const t = today();
  const weekday = new Date(t + "T12:00").getDay();
  const days = Array.from({ length: 14 * 7 + weekday + 1 }, (_, i) => addDays(t, i - 14 * 7 - weekday));
  const active = days.filter((d) => p.days[d]?.xp).length;
  const shade = (xp: number) => (!xp ? "var(--panel2)" : `color-mix(in srgb, var(--ok) ${xp >= p.goal * 2 ? 100 : xp >= p.goal ? 70 : 38}%, var(--panel2))`);
  return (
    <>
      <div className="grid w-full grid-flow-col grid-rows-7 gap-1" role="img" aria-label={`Active on ${active} of the last ${days.length} days`}>{days.map((d) => <span key={d} title={`${d}: ${p.days[d]?.xp ?? 0} XP`} className="aspect-square w-full max-w-9 rounded-[4px]" style={{ background: shade(p.days[d]?.xp ?? 0) }} />)}</div>
      <p className="mt-3 text-sm text-muted">{active} active day{active === 1 ? "" : "s"}. Brighter means more XP.</p>
    </>
  );
}
