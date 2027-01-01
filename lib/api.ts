import { GitHubError, solutionsRepo } from "@/lib/github";
import { NoStore } from "@/lib/site-store";
import { getSession, type Session } from "@/lib/session";

export const json = (body: unknown, status = 200) => Response.json(body, { status });

/** The signed-in person, or the answer to send back. */
export async function signedIn(request: Request): Promise<Session | Response> {
  // Only accept requests that come from this site (a simple CSRF guard).
  const origin = request.headers.get("origin");
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== new URL(request.url).host)) return json({ error: "Bad origin" }, 403);
  const session = await getSession();
  if (!session) return json({ error: "You are signed out.", signin: true }, 401);
  // A tab left open from another account must not write into this one.
  const asked = request.headers.get("x-account");
  if (asked && asked !== session.id) return json({ error: `You are now signed in as ${session.login}. Reload the page.` }, 409);
  return session;
}

export function failed(e: unknown) {
  if (e instanceof NoStore) return json({ error: "This site cannot save to accounts yet. Your work is kept in this browser.", nostore: true }, 503);
  if (!(e instanceof GitHubError)) {
    console.error(e);
    return json({ error: "Something went wrong while saving. Your work is kept in this browser." }, 500);
  }
  if (e.status === 401) return json({ error: "Your GitHub sign-in has ended.", signin: true }, 401);
  return json({ error: e.message + (e.status === 404 ? ` Check that the repo ${solutionsRepo()} exists and that you approved access.` : "") }, 502);
}
