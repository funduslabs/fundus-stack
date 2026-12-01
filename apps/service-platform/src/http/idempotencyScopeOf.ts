import type { RequestContext } from "../shared/interfaces/RequestContext.ts";

/**
 * Who an `Idempotency-Key` belongs to: the tenant (or the base host) and
 * the principal, or, for public operations, the client address.
 */
export function idempotencyScopeOf(context: RequestContext): string {
  return `${context.tenant?.id ?? "base"}:${context.principal?.id ?? `client:${context.clientAddress}`}`;
}
