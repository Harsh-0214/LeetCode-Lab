import { NextResponse, type NextRequest } from "next/server";
import { toGitHub } from "@/lib/oauth";
import { SESSION_COOKIE, STATE_COOKIE, cookieOptions, encryptSession, isOwner } from "@/lib/session";

/** Only pages of this site, so a crafted link cannot send people somewhere else. */
function safeNext(next: string, origin: string) {
  const url = URL.canParse(next, origin) ? new URL(next, origin) : null;
  return url && url.origin === origin && next.startsWith("/") && !url.pathname.startsWith("/api") ? url : new URL("/", origin);
}

// Step 2: GitHub sends the user back here with a one-time code. We swap it for an access token.
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const saved = request.cookies.get(STATE_COOKIE)?.value ?? "";
  const dot = saved.indexOf(".");
  const back = (error: string) => {
    const r = NextResponse.redirect(new URL(`/signin?error=${error}`, url.origin));
    r.cookies.delete(STATE_COOKIE);
    return r;
  };

  if (url.searchParams.get("error")) return back(url.searchParams.get("error") === "access_denied" ? "denied" : "failed");
  if (!code || !state || dot < 1 || state !== saved.slice(0, dot)) return back("expired");

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${url.origin}/api/auth/callback`,
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string; scope?: string; error?: string };
    if (!tokenData.access_token) throw new Error(tokenData.error ?? "no token returned");

    const userRes = await fetch("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${tokenData.access_token}`, "User-Agent": "leetcode-lab" },
    });
    const user = (await userRes.json()) as { id?: number; login?: string; avatar_url?: string };
    if (!user.login || !user.id) throw new Error("could not read the GitHub profile");

    // Only the owner is asked for repo access, in a second step. "r" means that was just done.
    const owner = isOwner(user.login);
    if (owner && !state.endsWith("r") && !tokenData.scope?.split(/[ ,]+/).includes("repo")) return toGitHub(url.origin, saved.slice(dot + 1), true);

    const value = await encryptSession({ id: String(user.id), token: owner ? tokenData.access_token : "", login: user.login, avatar: user.avatar_url ?? "" });
    const response = NextResponse.redirect(safeNext(saved.slice(dot + 1), url.origin));
    response.cookies.set(SESSION_COOKIE, value, { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 });
    response.cookies.delete(STATE_COOKIE);
    return response;
  } catch (e) {
    console.error("Sign-in failed:", e instanceof Error ? e.message : e);
    return back("failed");
  }
}
