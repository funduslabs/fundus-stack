import type { UseQueryResult } from "@tanstack/react-query";
import type { IPermission } from "../interfaces/IPermission.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One permission, e.g. `mcp-gateway.use` (`GET /organization/permissions/{id}`). Waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @returns The query of the resource.
 */
export function usePermission(id: string | undefined): UseQueryResult<IPermission> {
  return usePlatformItem({
    key: ["permissions", "get"],
    id,
    read: (client, itemId, options) => client.permissions.get(itemId, options),
  });
}
