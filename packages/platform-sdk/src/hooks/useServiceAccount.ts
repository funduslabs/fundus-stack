import type { UseQueryResult } from "@tanstack/react-query";
import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One service account (`GET /organization/service-accounts/{id}`). Waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @returns The query of the resource.
 */
export function useServiceAccount(id: string | undefined): UseQueryResult<IServiceAccount> {
  return usePlatformItem({
    key: ["serviceAccounts", "get"],
    id,
    read: (client, itemId, options) => client.serviceAccounts.get(itemId, options),
  });
}
