"use client";

import Link from "next/link";
import { SECTIONS, unitById } from "@/lib/learn/curriculum";
import { problemsOf } from "@/lib/learn/mastery";
import { unitStates } from "@/lib/learn/progress";
import { useProgress } from "@/lib/learn/store";
import { TOPICS, topicLink } from "@/lib/learn/topics";

/** Every LeetCode topic in the order the path teaches it. */
export default function Topics() {
  const p = useProgress();
  const states = p?.results.length ? unitStates(p) : undefined;
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-10 sm:px-6">
      <header className="max-w-2xl">
        <h1 className="text-balance text-4xl font-extrabold sm:text-5xl">Every LeetCode topic, in order</h1>
        <p className="mt-3 text-lg text-muted">LeetCode sorts its problems into {TOPICS.length} topics. Here is where the path teaches each one. Finish a topic&apos;s unit, and its questions are yours to solve.</p>
      </header>
      {SECTIONS.map((s) => {
        const rows = s.units.map((u) => ({ u, topics: TOPICS.filter((t) => t.units[0] === u.id) })).filter((r) => r.topics.length);
        if (!rows.length) return null;
        return (
          <section key={s.id} aria-labelledby={`t-${s.id}`}>
            <h2 id={`t-${s.id}`} className="border-b-2 pb-2 text-2xl font-bold" style={{ borderColor: s.hue }}>{s.title}</h2>
            <ul>
              {rows.map(({ u, topics }) => {
                const state = states?.[u.id] ?? "locked", done = state === "done";
                const n = problemsOf(u).length, have = problemsOf(u).filter((x) => p?.solved[x.number]).length;
                return (
                  <li key={u.id} className="grid gap-x-6 gap-y-3 border-b border-line py-4 sm:grid-cols-[15rem_1fr]">
                    <div>
                      {state === "locked" ? <b className="text-muted">{u.title}</b> : <Link href={`/learn/${u.id}/1`} className="font-bold underline-offset-4 hover:underline">{u.title}</Link>}
                      <span className="block text-sm text-muted">{done ? <span className="text-ok">✓ Finished</span> : state === "open" ? "You are here" : "Later on your path"}{n > 0 && ` · ${have} of ${n} solved`}</span>
                    </div>
                    <ul className="flex flex-col gap-2">
                      {topics.map((t) => (
                        <li key={t.slug} className="flex flex-wrap items-baseline justify-between gap-x-4">
                          <span><span className="font-semibold">{t.name}</span>{t.units.length > 1 && <span className="text-sm text-muted"> · also in {t.units.slice(1).map((id) => unitById.get(id)!.title).join(", ")}</span>}</span>
                          <a href={topicLink(t)} target="_blank" rel="noreferrer" aria-label={`${t.name} on LeetCode`} className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline">LeetCode list ↗</a>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
