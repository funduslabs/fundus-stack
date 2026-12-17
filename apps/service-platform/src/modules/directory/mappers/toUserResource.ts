import type { JsonApiResource } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { User } from "../../../interfaces/User.ts";

/**
 * Turns a user into its `users` resource.
 */
export function toUserResource(_context: RequestContext, user: User): JsonApiResource {
  return {
    type: "users",
    id: user.id,
    attributes: {
      email: user.email,
      displayName: user.displayName,
      ...(user.locale === null ? {} : { locale: user.locale }),
      ...(user.theme === null ? {} : { theme: user.theme }),
      status: user.status,
      breakGlass: user.breakGlass,
      externalId: user.externalId,
      managedBy: user.managedBy,
      mfaEnabled: user.mfaEnabled,
      lastSignInAt: user.lastSignInAt?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/organization/users/${user.id}` },
  };
}
