import type { UseQueryResult } from "@tanstack/react-query";
import type { VersionedCustomerService } from "../interfaces/VersionedCustomerService.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One customer service with its `etag` (`GET /organization/customer-services/{id}`).
 * Waits while the id is `undefined`.
 */
export function useCustomerService(id: string | undefined): UseQueryResult<VersionedCustomerService> {
  return usePlatformItem({
    key: ["customerServices", "get"],
    id,
    read: (client, itemId, options) => client.customerServices.get(itemId, options),
  });
}
