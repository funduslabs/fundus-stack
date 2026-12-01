import type { UseQueryResult } from "@tanstack/react-query";
import type { Permission } from "../interfaces/Permission.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/** One permission, e.g. `mcp_gateway.use` (`GET /organization/permissions/{id}`). Waits while the id is `undefined`. */
export function usePermission(id: string | undefined): UseQueryResult<Permission> {
  return usePlatformItem({
    key: ["permissions", "get"],
    id,
    read: (client, itemId, options) => client.permissions.get(itemId, options),
  });
}
