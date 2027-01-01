import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { EncryptJWT, jwtDecrypt } from "jose";

export const SESSION_COOKIE = "ll_session";
export const STATE_COOKIE = "ll_state";

/** `token` is empty for everyone but the owner: nobody else's GitHub is ever touched. */
export type Session = { id: string; token: string; login: string; avatar: string };

/** Solutions are committed to a GitHub repo for this one person. Everyone else saves on the site. */
export const isOwner = (login: string) => login.toLowerCase() === (process.env.SOLUTIONS_OWNER || "Harsh-0214").toLowerCase();

// The session is an ENCRYPTED cookie, because the owner's holds a GitHub access token.
function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHash("sha256").update(secret).digest();
}

export async function encryptSession(s: Session) {
  return new EncryptJWT({ ...s })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .encrypt(key());
}

export async function getSession(): Promise<Session | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return null;
  try {
    const { payload } = await jwtDecrypt(value, key());
    if (!payload.id) return null; // from before ids were kept: sign in again
    return {
      id: String(payload.id),
      token: String(payload.token),
      login: String(payload.login),
      avatar: String(payload.avatar ?? ""),
    };
  } catch {
    return null; // expired, tampered with, or AUTH_SECRET changed
  }
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
