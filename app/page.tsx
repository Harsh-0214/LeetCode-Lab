import Link from "next/link";
import { chapters, allProblems } from "@/lib/guide";
import { getSession } from "@/lib/session";
import { listSolved, solutionsRepo } from "@/lib/github";

export default async function Home() {
  const session = await getSession();
  let solved = new Set<number>();
  let progressError = false;
  if (session) {
    try {
      solved = await listSolved(session.token, process.env.SOLUTIONS_OWNER || session.login, solutionsRepo());
    } catch {
      progressError = true;
    }
  }
  const total = allProblems.length;

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">LeetCode Lab</h1>
        <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
          A textbook for the 14 patterns behind most interview questions. Read a chapter, solve the practice problems,
          watch your code run line by line, then save it to GitHub.
        </p>
        {session ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {progressError
              ? "Could not read your solutions repo. Check that SOLUTIONS_REPO exists and you signed in with access to it."
              : `${solved.size} of ${total} problems saved in your repo.`}
          </p>
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Sign in with GitHub (top right) to save solutions and track progress. Visualizing works without signing in.
          </p>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {chapters.map((c) => {
          const done = c.problems.filter((p) => solved.has(p.number)).length;
          return (
            <Link
              key={c.id}
              href={`/chapters/${c.id}`}
              className="flex flex-col gap-2 rounded-lg border border-zinc-200 bg-white p-4 transition-colors hover:border-indigo-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-500"
            >
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>Chapter {c.chapter}</span>
                {c.core && <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200">Core</span>}
              </div>
              <h2 className="font-medium">{c.name}</h2>
              <p className="line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{c.analogy}</p>
              <div className="mt-auto flex items-center gap-2 pt-1">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div className="h-full bg-indigo-500" style={{ width: `${(done / c.problems.length) * 100}%` }} />
                </div>
                <span className="font-mono text-xs text-zinc-500">
                  {done}/{c.problems.length}
                </span>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
