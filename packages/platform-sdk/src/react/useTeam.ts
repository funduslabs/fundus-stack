import type { UseQueryResult } from "@tanstack/react-query";
import type { Team } from "../interfaces/Team.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/** One team (`GET /organization/teams/{id}`). Waits while the id is `undefined`. */
export function useTeam(id: string | undefined): UseQueryResult<Team> {
  return usePlatformItem({
    key: ["teams", "get"],
    id,
    read: (client, id, options) => client.teams.get(id, options),
  });
}
