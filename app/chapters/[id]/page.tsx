import Link from "next/link";
import { notFound } from "next/navigation";
import { chapters, chapterById, chapterColor } from "@/lib/guide";
import ReadyChecklist from "@/components/ReadyChecklist";
import { getSession } from "@/lib/session";
import { listSolved, solutionsRepo } from "@/lib/github";

export function generateStaticParams() {
  return chapters.map((c) => ({ id: c.id }));
}

const diffColor = { Easy: "text-ok", Medium: "text-mark", Hard: "text-bad" } as const;

export default async function ChapterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = chapterById.get(id);
  if (!c) notFound();

  const session = await getSession();
  let solved = new Set<number>();
  if (session) {
    try {
      solved = await listSolved(session.token, process.env.SOLUTIONS_OWNER || session.login, solutionsRepo());
    } catch {
      /* progress is optional */
    }
  }
  const idx = chapters.findIndex((x) => x.id === c.id);
  const prev = chapters[idx - 1];
  const next = chapters[idx + 1];
  const done = c.problems.filter((p) => solved.has(p.number)).length;

  return (
    <div
      style={{ ["--hue" as string]: chapterColor(c.chapter) }}
      className="grid min-h-[calc(100dvh-3.6rem)] gap-2 p-2 lg:h-[calc(100dvh-3.6rem)] lg:grid-cols-[minmax(0,1fr)_26rem]"
    >
      {/* Left: the lesson */}
      <article className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-panel">
        <div className="relative shrink-0 border-b border-line px-6 py-5">
          <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[var(--hue)]" />
          <Link href="/practice" className="text-sm text-muted hover:text-ink">← All chapters · {c.chapter} of {chapters.length}</Link>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[var(--hue)] sm:text-4xl">{c.name}</h1>
          <p className="mt-1 max-w-3xl text-muted">{c.analogy}</p>
        </div>

        <div className="min-h-0 flex-1 overflow-auto px-6 py-6">
          <div className="mx-auto flex max-w-3xl flex-col gap-8">
            <Section title="Words you need">
              <dl className="grid gap-3">
                {c.words.map((w) => (
                  <div key={w.term} className="rounded-xl bg-panel2 p-3">
                    <dt className="font-semibold">{w.term}</dt>
                    <dd className="text-sm text-muted">{w.meaning}</dd>
                  </div>
                ))}
              </dl>
            </Section>

            <Section title="How to spot this pattern">
              <ul className="list-disc space-y-1 pl-5 text-sm">{c.signals.map((s) => <li key={s}>{s}</li>)}</ul>
            </Section>

            <Section title="The idea">
              <p className="whitespace-pre-line text-sm leading-relaxed">{c.idea}</p>
            </Section>

            <Section title="Templates">
              <div className="flex flex-col gap-4">
                {c.templates.map((t) => (
                  <div key={t.title}>
                    <h3 className="mb-1 text-sm font-semibold">{t.title}</h3>
                    <pre className="overflow-auto rounded-xl border border-line bg-[#10121a] p-3 font-mono text-[13px]">{t.code}</pre>
                  </div>
                ))}
              </div>
            </Section>

            {c.newConcepts.length > 0 && (
              <Section title="New concepts in this chapter">
                <div className="flex flex-col gap-4">
                  {c.newConcepts.map((n) => (
                    <div key={n.name}>
                      <h3 className="font-mono text-sm font-semibold">{n.name}</h3>
                      <p className="text-sm text-muted">{n.explanation}</p>
                      {n.example && <pre className="mt-1 overflow-auto rounded-lg bg-panel2 p-2 font-mono text-xs">{n.example}</pre>}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {c.programmingSkill && (
              <Section title="Programming skill for this chapter">
                <h3 className="text-sm font-semibold">{c.programmingSkill.title}</h3>
                <p className="text-sm text-muted">{c.programmingSkill.lesson}</p>
                <p className="text-sm"><span className="font-semibold">Try this: </span>{c.programmingSkill.tryThis}</p>
              </Section>
            )}

            <Section title="Speed and size">
              <ul className="list-disc space-y-1 pl-5 text-sm">{c.complexity.map((s) => <li key={s}>{s}</li>)}</ul>
            </Section>

            <Section title="Common mistakes">
              <ul className="list-disc space-y-1 pl-5 text-sm">{c.mistakes.map((s) => <li key={s}>{s}</li>)}</ul>
            </Section>

            <Section title="You are ready for the practice problems when you can">
              <ReadyChecklist chapterId={c.id} items={c.readyWhen} />
            </Section>

            <nav className="flex justify-between border-t border-line pt-4 text-sm">
              {prev ? <Link href={`/chapters/${prev.id}`} className="hover:text-[var(--hue)]">← {prev.name}</Link> : <span />}
              {next ? <Link href={`/chapters/${next.id}`} className="hover:text-[var(--hue)]">{next.name} →</Link> : <span />}
            </nav>
          </div>
        </div>
      </article>

      {/* Right: practice problems */}
      <aside className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-panel">
        <div className="shrink-0 border-b border-line px-4 py-4">
          <h2 className="text-lg font-bold">Practice problems</h2>
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-panel2">
              <div className="h-full rounded-full bg-[var(--hue)]" style={{ width: `${(done / c.problems.length) * 100}%` }} />
            </div>
            <span className="font-mono text-xs text-muted">{done}/{c.problems.length}</span>
          </div>
        </div>
        <ul className="min-h-0 flex-1 overflow-auto p-2">
          {c.problems.map((p) => (
            <li key={p.number}>
              <Link href={`/problems/${p.number}`} className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-panel2">
                <span className={`w-4 text-center ${solved.has(p.number) ? "text-ok" : "text-line"}`} aria-label={solved.has(p.number) ? "Saved" : "Not saved"}>
                  {solved.has(p.number) ? "✓" : "○"}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium">{p.title}</span>
                  <span className="font-mono text-xs text-muted">{p.number}{p.premium ? " · Premium" : ""}</span>
                </span>
                <span className={`text-xs font-semibold ${diffColor[p.difficulty]}`}>{p.difficulty}</span>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}
