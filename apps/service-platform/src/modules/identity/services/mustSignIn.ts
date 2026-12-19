import type { IAuthorizationRequest } from "../interfaces/IAuthorizationRequest.ts";
import type { IBrowserSession } from "../interfaces/IBrowserSession.ts";

/**
 * Whether the user must sign in (again) before the request goes on: no
 * session, `prompt=login`, or an authentication older than `max_age`.
 */
export function mustSignIn(request: IAuthorizationRequest, session: IBrowserSession | undefined): boolean {
  if (session === undefined || request.prompt === "login") return true;
  if (request.max_age === undefined) return false;
  return Date.now() - session.credential.authenticatedAt.getTime() > request.max_age * 1000;
}
