import Link from "next/link";
import { notFound } from "next/navigation";
import { chapters, chapterById } from "@/lib/guide";
import { getSession } from "@/lib/session";
import { listSolved, solutionsRepo } from "@/lib/github";

export function generateStaticParams() {
  return chapters.map((c) => ({ id: c.id }));
}

const diffColor = {
  Easy: "text-emerald-700 dark:text-emerald-400",
  Medium: "text-amber-700 dark:text-amber-400",
  Hard: "text-red-700 dark:text-red-400",
} as const;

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

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-zinc-500">Chapter {c.chapter} of {chapters.length}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{c.name}</h1>
        <p className="text-zinc-600 dark:text-zinc-400">{c.analogy}</p>
      </header>

      <Section title="Words you need">
        <dl className="grid gap-2">
          {c.words.map((w) => (
            <div key={w.term}>
              <dt className="font-medium">{w.term}</dt>
              <dd className="text-sm text-zinc-600 dark:text-zinc-400">{w.meaning}</dd>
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
              <h3 className="mb-1 text-sm font-medium">{t.title}</h3>
              <pre className="overflow-auto rounded-lg border border-zinc-200 bg-white p-3 font-mono text-[13px] dark:border-zinc-800 dark:bg-zinc-900">{t.code}</pre>
            </div>
          ))}
        </div>
      </Section>

      {c.newConcepts.length > 0 && (
        <Section title="New concepts in this chapter">
          <div className="flex flex-col gap-4">
            {c.newConcepts.map((n) => (
              <div key={n.name}>
                <h3 className="font-mono text-sm font-medium">{n.name}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{n.explanation}</p>
                {n.example && <pre className="mt-1 overflow-auto rounded-md bg-zinc-100 p-2 font-mono text-xs dark:bg-zinc-900">{n.example}</pre>}
              </div>
            ))}
          </div>
        </Section>
      )}

      {c.programmingSkill && (
        <Section title="Programming skill for this chapter">
          <h3 className="text-sm font-medium">{c.programmingSkill.title}</h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{c.programmingSkill.lesson}</p>
          <p className="mt-2 text-sm"><span className="font-medium">Try this: </span>{c.programmingSkill.tryThis}</p>
        </Section>
      )}

      <Section title="Speed and size">
        <ul className="list-disc space-y-1 pl-5 text-sm">{c.complexity.map((s) => <li key={s}>{s}</li>)}</ul>
      </Section>

      <Section title="Common mistakes">
        <ul className="list-disc space-y-1 pl-5 text-sm">{c.mistakes.map((s) => <li key={s}>{s}</li>)}</ul>
      </Section>

      <Section title="You are ready for the practice problems when you can">
        <ul className="list-disc space-y-1 pl-5 text-sm">{c.readyWhen.map((s) => <li key={s}>{s}</li>)}</ul>
      </Section>

      <Section title="Practice problems">
        <ul className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {c.problems.map((p) => (
            <li key={p.number}>
              <Link href={`/problems/${p.number}`} className="flex items-center gap-3 px-3 py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/60">
                <span className={`w-4 text-center ${solved.has(p.number) ? "text-emerald-600" : "text-zinc-300 dark:text-zinc-700"}`} aria-label={solved.has(p.number) ? "Saved" : "Not saved"}>
                  {solved.has(p.number) ? "✓" : "○"}
                </span>
                <span className="w-10 font-mono text-xs text-zinc-500">{p.number}</span>
                <span className="flex-1 text-sm">{p.title}</span>
                {p.premium && <span className="text-xs text-zinc-500">Premium</span>}
                <span className={`text-xs ${diffColor[p.difficulty]}`}>{p.difficulty}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <nav className="flex justify-between border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
        {prev ? <Link href={`/chapters/${prev.id}`} className="underline-offset-2 hover:underline">← {prev.name}</Link> : <span />}
        {next ? <Link href={`/chapters/${next.id}`} className="underline-offset-2 hover:underline">{next.name} →</Link> : <span />}
      </nav>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}
