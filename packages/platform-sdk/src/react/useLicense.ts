import type { UseQueryResult } from "@tanstack/react-query";
import type { License } from "../interfaces/License.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/** One product license (`GET /organization/licenses/{id}`). Waits while the id is `undefined`. */
export function useLicense(id: string | undefined): UseQueryResult<License> {
  return usePlatformItem({
    key: ["licenses", "get"],
    id,
    read: (client, id, options) => client.licenses.get(id, options),
  });
}
