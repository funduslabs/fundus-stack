import { readCookie } from "@fundusstack/server";
import { browserCookieName } from "../services/browserCookieName.ts";
import { hashToken } from "../shared/crypto/hashToken.ts";
import type { RequestContext } from "../shared/interfaces/RequestContext.ts";

/**
 * Who an `Idempotency-Key` belongs to: the tenant (or the operator address) and
 * the principal, or, for public operations, the client address and the
 * browser (its `fundus_browser` cookie, which the host page sets before the
 * first sign-in request). A stored sign-in answer, which may carry the
 * interaction cookie, is so replayed only to the browser that sent the
 * request (ADR 0014 §6.3).
 */
export function idempotencyScopeOf(context: RequestContext): string {
  const tenant = context.tenant?.id ?? "base";
  if (context.principal !== undefined) return `${tenant}:${context.principal.id}`;
  const browser = readCookie(context.request, browserCookieName);
  return `${tenant}:client:${context.clientAddress}${browser === undefined ? "" : `:browser:${hashToken(browser)}`}`;
}
