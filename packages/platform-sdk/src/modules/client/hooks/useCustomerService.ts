import type { UseQueryResult } from "@tanstack/react-query";
import type { IVersionedCustomerService } from "../interfaces/IVersionedCustomerService.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One customer service with its `etag` (`GET /organization/customer-services/{id}`).
 * Waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @returns The query of the resource.
 */
export function useCustomerService(id: string | undefined): UseQueryResult<IVersionedCustomerService> {
  return usePlatformItem({
    key: ["customerServices", "get"],
    id,
    read: (client, itemId, options) => client.customerServices.get(itemId, options),
  });
}
