import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Session } from "../interfaces/Session.ts";

/**
 * Turns the session of the request into its `sessions` resource.
 */
export function toSessionResource(_context: RequestContext, session: Session): JsonApiResource {
  return {
    type: "sessions",
    id: session.id,
    attributes: {
      principalType: session.principalType,
      email: session.email,
      method: session.method,
      mfa: session.mfa,
      breakGlass: session.breakGlass,
      current: true,
      authenticatedAt: session.authenticatedAt.toISOString(),
      lastActiveAt: session.lastActiveAt.toISOString(),
      userAgent: session.userAgent,
      ipAddress: session.ipAddress,
      createdAt: session.createdAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
    },
    relationships: {
      user: { data: session.principalType === "user" ? { type: "users", id: session.subjectId } : null },
    },
    links: { self: "/api/platform/v1/auth/sessions/current" },
  };
}
