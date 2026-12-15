import type { UseQueryResult } from "@tanstack/react-query";
import type { VersionedCustomerModule } from "../interfaces/VersionedCustomerModule.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One customer module with its `etag` (`GET /organization/customer-modules/{id}`).
 * Waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @returns The query of the resource.
 */
export function useCustomerModule(id: string | undefined): UseQueryResult<VersionedCustomerModule> {
  return usePlatformItem({
    key: ["customerModules", "get"],
    id,
    read: (client, itemId, options) => client.customerModules.get(itemId, options),
  });
}
