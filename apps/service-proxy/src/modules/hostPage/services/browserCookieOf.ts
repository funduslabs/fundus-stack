import { randomBytes } from "node:crypto";
import { readCookie, serializeCookie } from "@fundusstack/server-sdk/http";
import { BROWSER_COOKIE } from "../constants/BROWSER_COOKIE.ts";

/**
 * The `Set-Cookie` of a new browser cookie for a browser that has none: 32
 * random bytes, base64url, sent only to the sign-in API. It binds the
 * browser before its first sign-in request, so a retried answer is replayed
 * to it alone.
 *
 * @param request - The request of the browser.
 * @returns The header, or none when the browser has the cookie.
 */
export function browserCookieOf(request: Request): Readonly<Record<string, string>> {
  if (readCookie(request, BROWSER_COOKIE.name) !== undefined) return {};
  return {
    "set-cookie": serializeCookie({
      name: BROWSER_COOKIE.name,
      value: randomBytes(32).toString("base64url"),
      path: BROWSER_COOKIE.path,
      sameSite: "Lax",
    }),
  };
}
