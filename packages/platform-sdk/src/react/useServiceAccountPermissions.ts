import type { UseQueryResult } from "@tanstack/react-query";
import type { DirectAssignment } from "../interfaces/DirectAssignment.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/** The permissions given to a service account directly (`GET /organization/service-accounts/{id}/relationships/permissions`). Waits while the id is `undefined`. */
export function useServiceAccountPermissions(
  id: string | undefined,
): UseQueryResult<readonly DirectAssignment[]> {
  return usePlatformItem({
    key: ["serviceAccounts", "permissions"],
    id,
    read: (client, itemId, options) => client.serviceAccounts.permissions(itemId, options),
  });
}
