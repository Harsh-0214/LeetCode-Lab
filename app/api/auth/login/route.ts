import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { STATE_COOKIE, cookieOptions } from "@/lib/session";

// Step 1 of "Sign in with GitHub": send the user to GitHub to approve access.
export async function GET(request: Request) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return new Response("GITHUB_CLIENT_ID is not set. See the README for setup.", { status: 500 });
  }
  const origin = new URL(request.url).origin;
  const state = randomBytes(16).toString("hex"); // proves the callback is from our own request

  const url = new URL("https://github.com/login/oauth/authorize");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", `${origin}/api/auth/callback`);
  url.searchParams.set("scope", "repo"); // lets the app commit to your solutions repo
  url.searchParams.set("state", state);

  const response = NextResponse.redirect(url);
  response.cookies.set(STATE_COOKIE, state, { ...cookieOptions, maxAge: 600 });
  return response;
}
