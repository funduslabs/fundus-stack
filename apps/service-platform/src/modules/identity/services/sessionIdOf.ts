import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";

/**
 * The id of the session the request was authenticated with, or `undefined`
 * for a request with a bearer token or without a principal.
 *
 * @param context - The request context with the principal and its credential.
 * @returns The session id, or `undefined`.
 */
export function sessionIdOf(context: IRequestContext): string | undefined {
  const credential = context.principal?.credential;
  return credential?.type === "session" ? credential.sessionId : undefined;
}
