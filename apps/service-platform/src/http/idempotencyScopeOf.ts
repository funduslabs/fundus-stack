import { readCookie } from "@funduslabs/server";
import { interactionCookieName } from "../modules/identity/index.ts";
import { hashToken } from "../shared/crypto/index.ts";
import type { RequestContext } from "../shared/interfaces/RequestContext.ts";

/**
 * Who an `Idempotency-Key` belongs to: the tenant (or the base host) and
 * the principal, or, for public operations, the client address and the
 * browser's sign-in (interaction cookie). A stored sign-in answer, which
 * may carry a cookie or a secret, is so only replayed to the browser that
 * started the sign-in (ADR 0014 §6.3).
 */
export function idempotencyScopeOf(context: RequestContext): string {
  const tenant = context.tenant?.id ?? "base";
  if (context.principal !== undefined) return `${tenant}:${context.principal.id}`;
  const interaction = readCookie(context.request, interactionCookieName);
  const browser = interaction === undefined ? "" : `:sign-in:${hashToken(interaction)}`;
  return `${tenant}:client:${context.clientAddress}${browser}`;
}
