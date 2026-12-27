import { SESSION_COOKIE_NAMES } from "@fundusstack/server-sdk/http";

/** The name of one `name=value` part of a `Cookie` header, as `readCookie` reads it. */
function nameOf(part: string): string {
  const separator = part.indexOf("=");
  return separator > 0 ? part.slice(0, separator).trim() : "";
}

/**
 * Whether a `Cookie` header carries a session cookie of the platform.
 *
 * @param header - The `Cookie` header, or `null` without one.
 * @returns `true` when one of its cookies is a session cookie.
 */
export function hasSessionCookie(header: string | null): boolean {
  return header?.split(";").some((part) => isSessionCookie(nameOf(part))) === true;
}

/**
 * A `Cookie` header without any session cookie; `undefined` when nothing is left of it.
 *
 * @param header - The `Cookie` header, or `null` without one.
 * @returns The other cookies, or `undefined` when there are none.
 */
export function withoutSessionCookies(header: string | null): string | undefined {
  const rest = header?.split(";").filter((part) => !isSessionCookie(nameOf(part)));
  const joined = rest?.join(";").trim();
  return joined === "" ? undefined : joined;
}

/** Whether a cookie name is one of the session cookies of the platform. */
function isSessionCookie(name: string): boolean {
  return Object.values(SESSION_COOKIE_NAMES).some((sessionName) => sessionName === name);
}
