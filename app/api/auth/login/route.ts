import { NextResponse } from "next/server";
import { toGitHub } from "@/lib/oauth";

// Step 1 of "Sign in with GitHub": send the user to GitHub to approve access.
export async function GET(request: Request) {
  const here = new URL(request.url);
  if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET || !process.env.AUTH_SECRET) {
    console.error("Sign-in is not set up: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET and AUTH_SECRET are all needed.");
    return NextResponse.redirect(new URL("/signin?error=setup", here.origin));
  }
  return toGitHub(here.origin, here.searchParams.get("next") ?? "/");
}
