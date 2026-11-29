import { serializeCookie } from "../../../http/cookies/serializeCookie.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SessionCookieInput } from "../interfaces/SessionCookieInput.ts";
import { sessionCookieNames } from "./sessionCookieNames.ts";

/**
 * The `Set-Cookie` of a session: `fundus_session` (`SameSite=Lax`) on a
 * tenant origin, `fundus_operator_session` (`SameSite=Strict`) on the base
 * host; `HttpOnly`, `Secure`, host-only.
 */
export function toSessionCookie(_context: RequestContext, input: SessionCookieInput): string {
  return serializeCookie({
    name: sessionCookieNames[input.realm.kind],
    value: input.token,
    path: "/",
    maxAgeMs: input.maxAgeMs,
    sameSite: input.realm.kind === "operator" ? "Strict" : "Lax",
  });
}
