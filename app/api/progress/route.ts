import { parseProgress } from "@/lib/learn/progress";
import { GitHubError, getFile, putFile, solutionsRepo } from "@/lib/github";
import { getSession } from "@/lib/session";

const PATH = "leetcode-lab-progress.json";
const json = (body: unknown, status = 200) => Response.json(body, { status });

function failed(e: unknown, owner: string) {
  if (e instanceof GitHubError) return json({ error: e.message + (e.status === 404 ? ` Could not find the repo ${owner}/${solutionsRepo()}.` : "") }, 502);
  return json({ error: "Something went wrong." }, 500);
}

/** The learning progress saved in the student's solutions repo, or null. */
export async function GET() {
  const session = await getSession();
  if (!session) return json({ error: "Sign in with GitHub first." }, 401);
  const owner = process.env.SOLUTIONS_OWNER || session.login;
  try {
    const file = await getFile(session.token, owner, solutionsRepo(), PATH);
    if (!file) return json({ progress: null });
    try {
      return json({ progress: JSON.parse(file.content) });
    } catch {
      return json({ error: `${PATH} in your repo is not valid JSON.` }, 502);
    }
  } catch (e) {
    return failed(e, owner);
  }
}

export async function PUT(request: Request) {
  // Only accept requests that come from this site (a simple CSRF guard).
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: "Bad origin" }, 403);
  const session = await getSession();
  if (!session) return json({ error: "Sign in with GitHub first." }, 401);

  const text = await request.text();
  if (text.length > 800_000) return json({ error: "That progress file is too large." }, 413);
  let progress;
  try {
    progress = parseProgress(JSON.parse(text));
  } catch {
    progress = null;
  }
  if (!progress) return json({ error: "Invalid progress data." }, 400);

  const owner = process.env.SOLUTIONS_OWNER || session.login;
  try {
    const old = await getFile(session.token, owner, solutionsRepo(), PATH);
    await putFile(session.token, owner, solutionsRepo(), PATH, JSON.stringify(progress, null, 1) + "\n", "Back up LeetCode Lab progress", old?.sha);
    return json({ ok: true });
  } catch (e) {
    return failed(e, owner);
  }
}
