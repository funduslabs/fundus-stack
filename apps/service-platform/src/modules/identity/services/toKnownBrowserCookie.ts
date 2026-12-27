import { serializeCookie } from "@fundusstack/server-sdk/http";
import { KNOWN_BROWSER_COOKIE_NAME } from "./KNOWN_BROWSER_COOKIE_NAME.ts";

/**
 * The `Set-Cookie` that makes this browser a known one; sent only to
 * `/api/platform/v1/auth`. It holds random values and names nobody.
 *
 * @param input - The id of the completed sign-in with its token, or an empty value, and the lifetime in milliseconds, `0` to remove the cookie.
 * @returns The value of the `Set-Cookie` header.
 */
export function toKnownBrowserCookie(input: { readonly value: string; readonly maxAgeMs: number }): string {
  return serializeCookie({
    name: KNOWN_BROWSER_COOKIE_NAME,
    value: input.value,
    path: "/api/platform/v1/auth",
    maxAgeMs: input.maxAgeMs,
    sameSite: "Lax",
  });
}
