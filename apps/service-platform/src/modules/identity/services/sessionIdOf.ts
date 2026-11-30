import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * The id of the session the request was authenticated with, or `undefined`
 * for a request with a bearer token or without a principal.
 */
export function sessionIdOf(context: RequestContext): string | undefined {
  const credential = context.principal?.credential;
  return credential?.type === "session" ? credential.sessionId : undefined;
}
