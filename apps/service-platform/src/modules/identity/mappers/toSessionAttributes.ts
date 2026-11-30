import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Session } from "../interfaces/Session.ts";
import { sessionIdOf } from "../services/sessionIdOf.ts";

/**
 * The attributes of a `sessions` resource; `current` marks the session of
 * the request.
 */
export function toSessionAttributes(context: RequestContext, session: Session): Record<string, unknown> {
  return {
    principalType: session.principalType,
    email: session.email,
    method: session.method,
    mfa: session.mfa,
    breakGlass: session.breakGlass,
    current: sessionIdOf(context) === session.id,
    authenticatedAt: session.authenticatedAt.toISOString(),
    lastActiveAt: session.lastActiveAt.toISOString(),
    userAgent: session.userAgent,
    ipAddress: session.ipAddress,
    createdAt: session.createdAt.toISOString(),
    expiresAt: session.expiresAt.toISOString(),
  };
}
