import { platformQueryKey } from "@fundusstack/platform-sdk/react";
import { useHost } from "../providers/HostProvider.tsx";

/**
 * The query key of an answer of the platform to the signed-in principal,
 * below the keys of `@fundusstack/platform-sdk/react`
 * (`["fundus-platform", tenantId, principalId, …parts]`), so the host's own
 * queries never cross tenants or principals and invalidating
 * `key("users")` refetches the SDK's user lists too.
 */
export function useScopedQueryKey(): (...parts: readonly unknown[]) => readonly unknown[] {
  const { session } = useHost();
  return (...parts) =>
    platformQueryKey({ tenantId: session.tenant.id, principalId: session.principal.id }, ...parts);
}
