import type { UseQueryResult } from "@tanstack/react-query";
import type { IDirectAssignment } from "../interfaces/IDirectAssignment.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * The permissions given to a service account directly (`GET /organization/service-accounts/{id}/relationships/permissions`). Waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @returns The query of the resource.
 */
export function useServiceAccountPermissions(
  id: string | undefined,
): UseQueryResult<readonly IDirectAssignment[]> {
  return usePlatformItem({
    key: ["serviceAccounts", "permissions"],
    id,
    read: (client, itemId, options) => client.serviceAccounts.permissions(itemId, options),
  });
}
