import { readCookie } from "@fundusstack/server-sdk/http";
import { BROWSER_COOKIE_NAME } from "./BROWSER_COOKIE_NAME.ts";
import { hashToken } from "./hashToken.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";

/**
 * Who an `Idempotency-Key` belongs to: the tenant (or the operator address) and
 * the principal, or, for public operations, the client address and the
 * browser (its `fundus_browser` cookie, which the host page sets before the
 * first sign-in request). A stored sign-in answer, which may carry the
 * interaction cookie, is so replayed only to the browser that sent the
 * request.
 *
 * @param context - The request context with the tenant, the principal and the client address.
 * @returns The scope the key is stored under.
 */
export function idempotencyScopeOf(context: IRequestContext): string {
  const tenant = context.tenant?.id ?? "base";
  if (context.principal !== undefined) return `${tenant}:${context.principal.id}`;
  const browser = readCookie(context.request, BROWSER_COOKIE_NAME);
  return `${tenant}:client:${context.clientAddress}${browser === undefined ? "" : `:browser:${hashToken(browser)}`}`;
}
