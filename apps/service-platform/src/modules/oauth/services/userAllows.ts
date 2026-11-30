import { hasResourcePermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UserPermissionInput } from "../interfaces/UserPermissionInput.ts";

/**
 * Whether the request's principal has a permission on a user: the user
 * itself or an admin with `platform.manage_users` sees
 * (`view_credentials`) and revokes (`manage_credentials`) its authorised
 * applications.
 */
export function userAllows(context: RequestContext, input: UserPermissionInput): Promise<boolean> {
  return hasResourcePermission(context, {
    resource: { type: "user", id: input.userId },
    permission: input.permission,
  });
}
