import type { ISerializeCookieArgs } from "../interfaces/ISerializeCookieArgs.ts";

/**
 * Writes a `Set-Cookie` value. Every cookie of the service is `HttpOnly` and
 * `Secure` and has no `Domain`, so it stays with the origin that set it.
 *
 * @param input - The name, value, path and lifetime of the cookie.
 * @returns The value for a `Set-Cookie` header.
 */
export function serializeCookie(input: ISerializeCookieArgs): string {
  return [
    `${input.name}=${encodeURIComponent(input.value)}`,
    `Path=${input.path}`,
    ...(input.maxAgeMs === undefined ? [] : [`Max-Age=${Math.floor(input.maxAgeMs / 1000)}`]),
    "HttpOnly",
    "Secure",
    `SameSite=${input.sameSite}`,
  ].join("; ");
}
