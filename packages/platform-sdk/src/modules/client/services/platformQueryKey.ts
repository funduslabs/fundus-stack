import type { IPlatformQueryScope } from "../interfaces/IPlatformQueryScope.ts";

/**
 * The query key of the platform's answers to one principal in one tenant,
 * followed by the resource and the request:
 * `["fundus-platform", tenantId, principalId, "users", …]`. Invalidate
 * `platformQueryKey(scope)` to refetch everything,
 * `platformQueryKey(scope, "users")` for one resource.
 *
 * @param scope The tenant and principal whose answers the key holds.
 * @param parts The resource and the request, appended to the key.
 * @returns The query key.
 */
export function platformQueryKey(
  scope: IPlatformQueryScope,
  ...parts: readonly unknown[]
): readonly unknown[] {
  return ["fundus-platform", scope.tenantId, scope.principalId, ...parts];
}
