/**
 * The query key of the platform's answers in one tenant, followed by the
 * resource and the request: `["fundus-platform", tenantId, "users", …]`.
 * Invalidate `platformQueryKey(tenantId)` to refetch everything,
 * `platformQueryKey(tenantId, "users")` for one resource.
 */
export function platformQueryKey(tenantId: string, ...parts: readonly unknown[]): readonly unknown[] {
  return ["fundus-platform", tenantId, ...parts];
}
