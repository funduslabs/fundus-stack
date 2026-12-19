import type { IAuthorizeQuery } from "../interfaces/IAuthorizeQuery.ts";
import type { IBrowserSession } from "../interfaces/IBrowserSession.ts";

/**
 * Whether the user must sign in (again) before the request goes on: no
 * session, `prompt=login`, or an authentication older than `max_age`.
 *
 * @param request - The authorization request with `prompt` and `max_age`.
 * @param session - The browser session, `undefined` when not signed in.
 * @returns `true` when the user must sign in first.
 */
export function mustSignIn(request: IAuthorizeQuery, session: IBrowserSession | undefined): boolean {
  if (session === undefined || request.prompt === "login") return true;
  if (request.max_age === undefined) return false;
  return Date.now() - session.credential.authenticatedAt.getTime() > request.max_age * 1000;
}
