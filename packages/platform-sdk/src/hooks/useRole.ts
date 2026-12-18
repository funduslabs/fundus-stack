import type { UseQueryResult } from "@tanstack/react-query";
import type { IRole } from "../interfaces/IRole.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One role (`GET /organization/roles/{id}`). Waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @returns The query of the resource.
 */
export function useRole(id: string | undefined): UseQueryResult<IRole> {
  return usePlatformItem({
    key: ["roles", "get"],
    id,
    read: (client, itemId, options) => client.roles.get(itemId, options),
  });
}
