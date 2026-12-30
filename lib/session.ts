import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { EncryptJWT, jwtDecrypt } from "jose";

export const SESSION_COOKIE = "ll_session";
export const STATE_COOKIE = "ll_state";

export type Session = { token: string; login: string; avatar: string };

// The session is an ENCRYPTED cookie, because it holds the GitHub access token.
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
    return {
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
