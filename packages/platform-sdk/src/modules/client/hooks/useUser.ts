import type { UseQueryResult } from "@tanstack/react-query";
import type { IUser } from "../interfaces/IUser.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One user (`GET /organization/users/{id}`). Waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @returns The query of the resource.
 */
export function useUser(id: string | undefined): UseQueryResult<IUser> {
  return usePlatformItem({
    key: ["users", "get"],
    id,
    read: (client, itemId, options) => client.users.get(itemId, options),
  });
}
