import type { UseQueryResult } from "@tanstack/react-query";
import type { ITeam } from "../interfaces/ITeam.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One team (`GET /organization/teams/{id}`). Waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @returns The query of the resource.
 */
export function useTeam(id: string | undefined): UseQueryResult<ITeam> {
  return usePlatformItem({
    key: ["teams", "get"],
    id,
    read: (client, itemId, options) => client.teams.get(itemId, options),
  });
}
