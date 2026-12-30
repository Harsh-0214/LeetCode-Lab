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
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6">
      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div className="flex flex-col gap-4">
          <h1 className="font-display text-4xl font-bold leading-[1.05] sm:text-6xl">
            Read the pattern.<br />Write the code.<br />
            <span className="bg-markbg px-1 [box-decoration-break:clone]">Watch it run.</span>
          </h1>
          <p className="max-w-xl text-lg text-muted">
            {total} problems in 14 chapters. Every solution you write plays back one line at a time, with the variables drawn
            as you go, and saves to your GitHub.
          </p>
        </div>
        <div className="cell border border-line p-4">
          {session ? (
            progressError ? (
              <p className="text-sm text-muted">Could not read your solutions repo. Check that it exists and that you allowed repo access.</p>
            ) : (
              <>
                <p className="font-display text-5xl font-bold">{solved.size}<span className="text-2xl text-muted"> / {total}</span></p>
                <p className="mb-3 text-sm text-muted">problems saved in {solutionsRepo()}</p>
                <div className="h-2 border border-line"><div className="h-full bg-ok" style={{ width: `${(solved.size / total) * 100}%` }} /></div>
              </>
            )
          ) : (
            <p className="text-sm text-muted">Sign in with GitHub (top right) to save solutions and see your progress. You can run and visualize without signing in.</p>
          )}
        </div>
      </section>

      <section aria-label="Chapters" className="grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {chapters.map((c) => {
          const done = c.problems.filter((p) => solved.has(p.number)).length;
          return (
            <Link
              key={c.id}
              href={`/chapters/${c.id}`}
              className="cell group flex min-h-48 flex-col gap-2 p-4 transition-colors hover:bg-markbg"
            >
              <span className="font-display text-5xl font-bold leading-none text-line transition-colors group-hover:text-ink">
                {String(c.chapter).padStart(2, "0")}
              </span>
              <h2 className="mt-1 text-lg font-semibold leading-snug">{c.name}</h2>
              <p className="line-clamp-3 text-sm text-muted">{c.analogy}</p>
              <div className="mt-auto flex items-center gap-2 pt-2">
                <div className="h-1.5 flex-1 border border-line">
                  <div className="h-full bg-ok" style={{ width: `${(done / c.problems.length) * 100}%` }} />
                </div>
                <span className="font-mono text-xs text-muted">{done}/{c.problems.length}</span>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
