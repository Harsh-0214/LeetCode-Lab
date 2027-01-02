import type { Metadata } from "next";
import Link from "next/link";
import TraceMock from "@/components/TraceMock";
import { chapters, allProblems, chapterColor } from "@/lib/guide";
import { getSession, isOwner } from "@/lib/session";
import { solutionsRepo } from "@/lib/github";
import { solvedBy } from "@/lib/site-store";

export const metadata: Metadata = { title: "Problems | LeetCode Lab" };

export default async function Practice() {
  const session = await getSession();
  const owner = !!session && isOwner(session.login);
  let solved = new Set<number>();
  let progressError = false;
  if (session) {
    try {
      solved = await solvedBy(session);
    } catch {
      progressError = true;
    }
  }
  const total = allProblems.length;
  // Study path: the core interview chapters first, then the rest. Next up = first problem not yet saved.
  const path = [...allProblems].sort((a, b) => Number(!!chapters[b.chapterNumber - 1].core) - Number(!!chapters[a.chapterNumber - 1].core) || a.chapterNumber - b.chapterNumber);
  const nextUp = path.find((p) => !solved.has(p.number)) ?? path[0];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-14 px-4 py-12 sm:px-6">
      <section className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-6">
          <h1 className="font-display text-5xl font-extrabold leading-[1.02] sm:text-7xl">
            Watch your code <span className="text-blue">think.</span>
          </h1>
          <p className="max-w-lg text-lg text-muted">
            Learn the {chapters.length} topics behind most interview questions. Write a solution, then replay it one line at a time with
            every variable drawn out. One click saves it{owner ? " to your GitHub" : ""}.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/problems/${nextUp.number}`} className="rounded-lg bg-blue px-5 py-2.5 font-semibold text-[#0c0d12] hover:brightness-110">
              {solved.size ? `Next up: ${nextUp.title}` : "Start with Two Sum"}
            </Link>
            <Link href={`/chapters/${nextUp.chapterId}`} className="rounded-lg border border-line px-5 py-2.5 font-semibold hover:bg-panel2">
              Read the chapter first
            </Link>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted">
            {session ? (
              progressError ? (
                <span>Could not read your solutions repo. Check that it exists and that you allowed repo access.</span>
              ) : (
                <>
                  <div className="h-2 w-40 overflow-hidden rounded-full bg-panel2">
                    <div className="h-full rounded-full bg-ok" style={{ width: `${(solved.size / total) * 100}%` }} />
                  </div>
                  <span><b className="text-ink">{solved.size}</b> of {total} saved{owner ? ` in ${solutionsRepo()}` : ""}</span>
                </>
              )
            ) : (
              <span>{total} problems · sign in to save and track progress</span>
            )}
          </div>
        </div>
        <TraceMock />
      </section>

      <section aria-label="How to use this site" className="grid gap-3 sm:grid-cols-4">
        {[
          ["1. Learn the pattern", "Read the chapter: the words, how to spot it, the idea, a template."],
          ["2. Try it alone", "Write your own solution first. Use the timer to practice under pressure."],
          ["3. Watch it run", "Step through your code. If the answer is wrong, find the exact line."],
          ["4. Save and repeat", "Save your solution. Redo it from memory tomorrow. Core chapters come first."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-line bg-panel p-4">
            <p className="font-semibold">{t}</p>
            <p className="mt-1 text-sm text-muted">{d}</p>
          </div>
        ))}
      </section>

      <section aria-label="Chapters" className="flex flex-col gap-4">
        <div><h2 className="font-display text-2xl font-bold">Chapters</h2><p className="text-sm text-muted">Chapters marked Core show up in most interviews. Do those first. <Link href="/topics" className="text-ink underline underline-offset-4">See every LeetCode topic</Link></p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {chapters.map((c) => {
            const done = c.problems.filter((p) => solved.has(p.number)).length;
            const hue = chapterColor(c.chapter);
            return (
              <Link
                key={c.id}
                href={`/chapters/${c.id}`}
                style={{ ["--hue" as string]: hue }}
                className="group relative flex min-h-52 flex-col gap-2 overflow-hidden rounded-2xl border border-line bg-panel p-5 transition-colors hover:border-[var(--hue)]"
              >
                <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[var(--hue)]" />
                <div className="flex items-center justify-between">
                  <span className="font-display text-4xl font-extrabold leading-none text-[var(--hue)]">{String(c.chapter).padStart(2, "0")}</span>
                  <span className="flex items-center gap-1.5">{c.core && <span className="rounded-full bg-[var(--hue)] px-2.5 py-1 text-xs font-semibold text-[#0c0d12]">Core</span>}<span className="rounded-full bg-panel2 px-2.5 py-1 text-xs text-muted">{c.problems.length} problems</span></span>
                </div>
                <h3 className="mt-2 text-xl font-bold leading-snug">{c.name}</h3>
                <p className="line-clamp-3 text-sm text-muted">{c.analogy}</p>
                <div className="mt-auto flex items-center gap-2 pt-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-panel2">
                    <div className="h-full rounded-full bg-[var(--hue)]" style={{ width: `${(done / c.problems.length) * 100}%` }} />
                  </div>
                  <span className="font-mono text-xs text-muted">{done}/{c.problems.length}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
