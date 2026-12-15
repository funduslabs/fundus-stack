import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { BrowserSession } from "../interfaces/BrowserSession.ts";

/**
 * The browser session of the request's user, which the consent operations
 * require (their only security scheme is the session cookie).
 */
export function sessionOfPrincipal(context: RequestContext): BrowserSession {
  const principal = context.principal;
  if (principal?.type !== "user" || principal.credential.type !== "session") {
    throw new FundusError("unauthenticated", "A browser session is required.", { status: 401 });
  }
  return { principal, credential: principal.credential };
}
