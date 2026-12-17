import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useHost } from "../../../providers/HostProvider.tsx";
import type { IHostPreferences } from "../../../interfaces/IHostPreferences.ts";
import { saveAccountPreferences } from "../services/saveAccountPreferences.ts";

/**
 * Saves a new language or theme on the user's account
 * (`PATCH /auth/me`). Saves run one after the other, so each reads the
 * `ETag` the one before left.
 *
 * @returns The mutation.
 */
export function useSaveAccountPreferences(): UseMutationResult<void, Error, Partial<IHostPreferences>> {
  const { fetch, session } = useHost();
  return useMutation({
    scope: { id: "identity.account-preferences" },
    mutationFn: (changes) => saveAccountPreferences(fetch, session.principal.id, changes),
  });
}
