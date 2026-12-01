import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { TokenExpiry } from "../interfaces/TokenExpiry.ts";

/**
 * The expiry of a new token: the requested time, which must be in the
 * future; where `tokens.maxLifetime` is set, at most that far ahead, and
 * that far when none was requested. Without the setting `null` means never.
 */
export function tokenExpiryOf(context: RequestContext, requested: string | null | undefined): TokenExpiry {
  const now = Date.now();
  const maxLifetime = context.config.tokens.maxLifetime;
  const latest = maxLifetime === undefined ? undefined : now + maxLifetime;
  if (requested === undefined || requested === null) {
    return { kind: "accepted", expiresAt: latest === undefined ? null : new Date(latest) };
  }
  const expiresAt = new Date(requested);
  if (expiresAt.getTime() <= now) return { kind: "expiry_passed" };
  if (latest !== undefined && expiresAt.getTime() > latest) return { kind: "expiry_too_late" };
  return { kind: "accepted", expiresAt };
}
