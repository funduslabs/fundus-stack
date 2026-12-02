import type { UseQueryResult } from "@tanstack/react-query";
import type { DirectAssignment } from "../interfaces/DirectAssignment.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/** The roles given to a service account directly (`GET /organization/service-accounts/{id}/relationships/roles`). Waits while the id is `undefined`. */
export function useServiceAccountRoles(id: string | undefined): UseQueryResult<readonly DirectAssignment[]> {
  return usePlatformItem({
    key: ["serviceAccounts", "roles"],
    id,
    read: (client, itemId, options) => client.serviceAccounts.roles(itemId, options),
  });
}
