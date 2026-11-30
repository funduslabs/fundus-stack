import type { AuthorizationRequest } from "../interfaces/AuthorizationRequest.ts";
import type { BrowserSession } from "../interfaces/BrowserSession.ts";

/**
 * Whether the user must sign in (again) before the request goes on: no
 * session, `prompt=login`, or an authentication older than `max_age`.
 */
export function mustSignIn(request: AuthorizationRequest, session: BrowserSession | undefined): boolean {
  if (session === undefined || request.prompt === "login") return true;
  if (request.max_age === undefined) return false;
  return Date.now() - session.credential.authenticatedAt.getTime() > request.max_age * 1000;
}
