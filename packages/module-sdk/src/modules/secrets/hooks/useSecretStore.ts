import { platformQueryKey } from "@fundusstack/platform-sdk/react";
import { useMemo } from "react";
import { usePlatform } from "../../../PlatformContext.tsx";
import type { ISecretStore } from "../interfaces/ISecretStore.ts";
import { createSecretsClient } from "../services/createSecretsClient.ts";

/**
 * The secrets of the platform for the hooks of a `SecretField`. The query
 * keys start like those of `@fundusstack/platform-sdk`, with the tenant and
 * the user.
 *
 * @returns The client and the query keys.
 */
export function useSecretStore(): ISecretStore {
  const { fetch, tenant, principal } = usePlatform();
  return useMemo(
    () => ({
      client: createSecretsClient(fetch),
      keyOf: (...parts) =>
        platformQueryKey({ tenantId: tenant.id, principalId: principal.id }, "secrets", ...parts),
    }),
    [fetch, tenant.id, principal.id],
  );
}
