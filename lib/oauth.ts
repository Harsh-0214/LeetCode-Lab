import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { STATE_COOKIE, cookieOptions } from "@/lib/session";

/** Sends the browser to GitHub. Without `repo` GitHub only tells us the public name and picture. */
export function toGitHub(origin: string, next: string, repo = false) {
  const state = randomBytes(16).toString("hex") + (repo ? "r" : ""); // proves the callback is from our own request
  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", process.env.GITHUB_CLIENT_ID ?? "");
  url.searchParams.set("redirect_uri", `${origin}/api/auth/callback`);
  if (repo) url.searchParams.set("scope", "repo"); // lets the app commit to the owner's solutions repo
  else url.searchParams.set("prompt", "select_account"); // on a shared computer, never sign in as the last person
  url.searchParams.set("state", state);
  const response = NextResponse.redirect(url);
  // The page to come back to travels with the state.
  response.cookies.set(STATE_COOKIE, `${state}.${next}`, { ...cookieOptions, maxAge: 600 });
  return response;
}
