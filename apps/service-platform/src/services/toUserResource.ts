import type { IJsonApiResource } from "@fundusstack/server";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IUser } from "../interfaces/IUser.ts";

/**
 * Turns a user into its `users` resource.
 */
export function toUserResource(_context: IRequestContext, user: IUser): IJsonApiResource {
  return {
    type: "users",
    id: user.id,
    attributes: {
      email: user.email,
      displayName: user.displayName,
      ...(user.locale === null ? {} : { locale: user.locale }),
      ...(user.theme === null ? {} : { theme: user.theme }),
      status: user.status,
      isBreakGlass: user.isBreakGlass,
      externalId: user.externalId,
      managedBy: user.managedBy,
      isMfaEnabled: user.isMfaEnabled,
      lastSignInAt: user.lastSignInAt?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/organization/users/${user.id}` },
  };
}
