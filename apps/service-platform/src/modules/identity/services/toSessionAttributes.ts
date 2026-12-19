import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISession } from "../interfaces/ISession.ts";
import { sessionIdOf } from "./sessionIdOf.ts";

/**
 * The attributes of a `sessions` resource; `isCurrent` marks the session of
 * the request.
 *
 * @param context - The request context, whose session decides `isCurrent`.
 * @param session - The session to present.
 * @returns The attributes.
 */
export function toSessionAttributes(context: IRequestContext, session: ISession): Record<string, unknown> {
  return {
    principalType: session.principalType,
    email: session.email,
    method: session.method,
    hasMfa: session.hasMfa,
    isBreakGlass: session.isBreakGlass,
    isCurrent: sessionIdOf(context) === session.id,
    authenticatedAt: session.authenticatedAt.toISOString(),
    lastActiveAt: session.lastActiveAt.toISOString(),
    userAgent: session.userAgent,
    ipAddress: session.ipAddress,
    createdAt: session.createdAt.toISOString(),
    expiresAt: session.expiresAt.toISOString(),
  };
}
