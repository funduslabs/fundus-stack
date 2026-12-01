import type { UseQueryResult } from "@tanstack/react-query";
import type { Role } from "../interfaces/Role.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/** One role (`GET /organization/roles/{id}`). Waits while the id is `undefined`. */
export function useRole(id: string | undefined): UseQueryResult<Role> {
  return usePlatformItem({
    key: ["roles", "get"],
    id,
    read: (client, itemId, options) => client.roles.get(itemId, options),
  });
}
