import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { BrowserSession } from "../interfaces/BrowserSession.ts";

/**
 * The browser session of the request's user, which the consent operations
 * require (their only security scheme is the session cookie).
 *
 * @param context - The request.
 * @returns The session, or `401` `unauthenticated` without one.
 */
export function sessionOfPrincipal(context: RequestContext): IResult<BrowserSession, IRequestError> {
  const principal = context.principal;
  if (principal?.type !== "user" || principal.credential.type !== "session") {
    return err({ code: "unauthenticated", detail: "A browser session is required." });
  }
  return ok({ principal, credential: principal.credential });
}
