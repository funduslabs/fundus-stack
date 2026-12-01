import type { UseQueryResult } from "@tanstack/react-query";
import type { User } from "../interfaces/User.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/** One user (`GET /organization/users/{id}`). Waits while the id is `undefined`. */
export function useUser(id: string | undefined): UseQueryResult<User> {
  return usePlatformItem({
    key: ["users", "get"],
    id,
    read: (client, id, options) => client.users.get(id, options),
  });
}
