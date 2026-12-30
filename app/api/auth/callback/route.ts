import { NextResponse } from "next/server";
import { SESSION_COOKIE, STATE_COOKIE, cookieOptions, encryptSession } from "@/lib/session";

// Step 2: GitHub sends the user back here with a one-time code. We swap it for an access token.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieState = request.headers.get("cookie")?.match(new RegExp(`${STATE_COOKIE}=([^;]+)`))?.[1];

  if (!code || !state || state !== cookieState) {
    return new Response("Sign-in failed: the state check did not match. Try again.", { status: 400 });
  }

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
  const tokenData = (await tokenRes.json()) as { access_token?: string; error_description?: string };
  if (!tokenData.access_token) {
    return new Response(`Sign-in failed: ${tokenData.error_description ?? "no token returned"}`, { status: 400 });
  }

  const userRes = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${tokenData.access_token}`, "User-Agent": "leetcode-lab" },
  });
  const user = (await userRes.json()) as { login?: string; avatar_url?: string };
  if (!user.login) return new Response("Sign-in failed: could not read your GitHub profile.", { status: 400 });

  const value = await encryptSession({ token: tokenData.access_token, login: user.login, avatar: user.avatar_url ?? "" });
  const response = NextResponse.redirect(new URL("/", url.origin));
  response.cookies.set(SESSION_COOKIE, value, { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 });
  response.cookies.delete(STATE_COOKIE);
  return response;
}
