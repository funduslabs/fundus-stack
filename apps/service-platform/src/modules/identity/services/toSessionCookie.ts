import { serializeCookie, SESSION_COOKIE_NAMES } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IToSessionCookieArgs } from "../interfaces/IToSessionCookieArgs.ts";

/**
 * The `Set-Cookie` of a session: `__Host-fundus_session` on a tenant origin,
 * `__Host-fundus_operator_session` on the base host; `HttpOnly`, `Secure`,
 * `SameSite=Lax`, host-only.
 */
export function toSessionCookie(_context: IRequestContext, input: IToSessionCookieArgs): string {
  return serializeCookie({
    name: SESSION_COOKIE_NAMES[input.realm.kind],
    value: input.token,
    path: "/",
    maxAgeMs: input.maxAgeMs,
    sameSite: "Lax",
  });
}
