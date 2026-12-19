import { isLoopbackUrl } from "./isLoopbackUrl.ts";

/** A private-use scheme: a reverse domain name such as `com.example.app` (RFC 8252 §7.1). */
const PRIVATE_USE_SCHEME = /^[a-z][a-z0-9+-]*(\.[a-z0-9+-]+)+:$/u;

/**
 * Why a redirect URI cannot be registered, or `undefined` when it can:
 * `https`, a loopback URL or a private-use scheme, without fragment or
 * wildcard.
 *
 * @param value - The redirect URI to register, already a valid URL.
 * @returns The problem as a sentence, or `undefined`.
 */
export function redirectUriProblemOf(value: string): string | undefined {
  if (value.includes("#")) return `${value} has a fragment.`;
  if (value.includes("*")) return `${value} has a wildcard.`;
  const url = new URL(value);
  if (url.protocol === "https:" || isLoopbackUrl(url) || PRIVATE_USE_SCHEME.test(url.protocol))
    return undefined;
  return `${value} must use https, a loopback address or a private-use scheme.`;
}
