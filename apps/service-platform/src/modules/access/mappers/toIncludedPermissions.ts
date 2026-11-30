import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findCatalogPermission } from "../services/findCatalogPermission.ts";
import { toPermissionResource } from "./toPermissionResource.ts";

/**
 * The `permissions` resources of permission ids, once each, for `included`.
 */
export function toIncludedPermissions(
  context: RequestContext,
  permissionIds: readonly string[],
): JsonApiResource[] {
  return [...new Set(permissionIds)].flatMap((id) => {
    const permission = findCatalogPermission(id);
    return permission === undefined ? [] : [toPermissionResource(context, permission)];
  });
}
