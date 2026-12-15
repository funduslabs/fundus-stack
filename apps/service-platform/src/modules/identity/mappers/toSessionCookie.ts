import { serializeCookie } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SessionCookieInput } from "../interfaces/SessionCookieInput.ts";
import { sessionCookieNames } from "./sessionCookieNames.ts";

/**
 * The `Set-Cookie` of a session: `__Host-fundus_session` on a tenant origin,
 * `__Host-fundus_operator_session` on the base host; `HttpOnly`, `Secure`,
 * `SameSite=Lax`, host-only.
 */
export function toSessionCookie(_context: RequestContext, input: SessionCookieInput): string {
  return serializeCookie({
    name: sessionCookieNames[input.realm.kind],
    value: input.token,
    path: "/",
    maxAgeMs: input.maxAgeMs,
    sameSite: "Lax",
  });
}
