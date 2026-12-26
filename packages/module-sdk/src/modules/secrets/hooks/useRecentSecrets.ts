import { formatSecretUri, parseSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { ISecretPickerEntry } from "../../secretControls/interfaces/ISecretPickerEntry.ts";
import { skipToken, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { usePlatform } from "../../../PlatformContext.tsx";
import { readRecentSecrets } from "../services/readRecentSecrets.ts";
import { readSecretsByUri } from "../services/readSecretsByUri.ts";
import { recentSecretsKey } from "../services/recentSecretsKey.ts";
import { toSecretEntries } from "../services/toSecretEntries.ts";
import { useSecretStore } from "./useSecretStore.ts";

/**
 * The secrets the user chose last in this browser and may still use, read
 * once when the picker opens.
 *
 * @returns The entries, the last one first; none until the platform confirmed them.
 */
export function useRecentSecrets(): readonly ISecretPickerEntry[] {
  const { client, keyOf } = useSecretStore();
  const platform = usePlatform();
  const [recent] = useState(() => readRecentSecrets(recentSecretsKey(platform)));
  const uris = recent.flatMap((reference) => parseSecretUri(reference) ?? []);
  const { data } = useQuery({
    queryKey: keyOf("recent", recent),
    queryFn: uris.length === 0 ? skipToken : ({ signal }) => readSecretsByUri({ client, uris, signal }),
    placeholderData: () => undefined,
  });
  const entries = toSecretEntries(data ?? []);
  return recent.flatMap(
    (reference) =>
      entries.find(({ path, name }) => formatSecretUri({ folder: path, name }) === reference) ?? [],
  );
}
