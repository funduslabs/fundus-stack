import type { UseQueryResult } from "@tanstack/react-query";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/** One service account (`GET /organization/service-accounts/{id}`). Waits while the id is `undefined`. */
export function useServiceAccount(id: string | undefined): UseQueryResult<ServiceAccount> {
  return usePlatformItem({
    key: ["serviceAccounts", "get"],
    id,
    read: (client, itemId, options) => client.serviceAccounts.get(itemId, options),
  });
}
