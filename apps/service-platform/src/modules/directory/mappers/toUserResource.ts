import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UserResourceInput } from "../interfaces/UserResourceInput.ts";

/**
 * Turns a user into its `users` resource. `mfaEnabled` comes from the
 * identity module, which owns authenticator apps.
 */
export function toUserResource(_context: RequestContext, input: UserResourceInput): JsonApiResource {
  const { user } = input;
  return {
    type: "users",
    id: user.id,
    attributes: {
      email: user.email,
      displayName: user.displayName,
      ...(user.locale === null ? {} : { locale: user.locale }),
      status: user.status,
      breakGlass: user.breakGlass,
      externalId: user.externalId,
      managedBy: user.managedBy,
      mfaEnabled: input.mfaEnabled,
      lastSignInAt: user.lastSignInAt?.toISOString() ?? null,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/organization/users/${user.id}` },
  };
}
