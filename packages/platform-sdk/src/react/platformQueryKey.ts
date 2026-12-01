import type { PlatformQueryScope } from "./interfaces/PlatformQueryScope.ts";

/**
 * The query key of the platform's answers to one principal in one tenant,
 * followed by the resource and the request:
 * `["fundus-platform", tenantId, principalId, "users", …]`. Invalidate
 * `platformQueryKey(scope)` to refetch everything,
 * `platformQueryKey(scope, "users")` for one resource.
 */
export function platformQueryKey(
  scope: PlatformQueryScope,
  ...parts: readonly unknown[]
): readonly unknown[] {
  return ["fundus-platform", scope.tenantId, scope.principalId, ...parts];
}
