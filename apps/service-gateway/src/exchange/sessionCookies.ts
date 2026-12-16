import { sessionCookieNames } from "@fundusstack/server";

/** The names of the session cookies of the platform. */
const SESSION_COOKIES: ReadonlySet<string> = new Set(Object.values(sessionCookieNames));

/** The name of one `name=value` part of a `Cookie` header, as `readCookie` reads it. */
function nameOf(part: string): string {
  const separator = part.indexOf("=");
  return separator > 0 ? part.slice(0, separator).trim() : "";
}

/** Whether a `Cookie` header carries a session cookie of the platform. */
export function hasSessionCookie(header: string | null): boolean {
  return header?.split(";").some((part) => SESSION_COOKIES.has(nameOf(part))) === true;
}

/** A `Cookie` header without any session cookie; `undefined` when nothing is left of it. */
export function withoutSessionCookies(header: string | null): string | undefined {
  const rest = header?.split(";").filter((part) => !SESSION_COOKIES.has(nameOf(part)));
  const joined = rest?.join(";").trim();
  return joined === "" ? undefined : joined;
}
