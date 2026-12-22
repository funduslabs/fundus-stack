import { useMemo } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useScopedQueryKey } from "../../../hooks/useScopedQueryKey.ts";
import type { ISecretsStore } from "../interfaces/ISecretsStore.ts";
import { createSecretsClient } from "../services/createSecretsClient.ts";

/**
 * The secrets of the platform for the hooks of the secret pages. The query
 * keys start like those of `SecretField`, so a change here refreshes the
 * fields on the page too.
 *
 * @returns The client and the query keys.
 */
export function useSecretsStore(): ISecretsStore {
  const { fetch } = useHost();
  const scopedKey = useScopedQueryKey();
  const client = useMemo(() => createSecretsClient(fetch), [fetch]);
  return { client, keyOf: (...parts) => scopedKey("secrets", ...parts) };
}
