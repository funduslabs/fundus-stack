import type { UseQueryResult } from "@tanstack/react-query";
import type { IApplication } from "../interfaces/IApplication.ts";
import { usePlatformItem } from "./usePlatformItem.ts";

/**
 * One OAuth application, e.g. the MCP client of a call (`GET /organization/applications/{id}`); needs `platform.manage_applications`. Waits while the id is `undefined`.
 *
 * @param id The id of the resource; the query waits while it is `undefined`.
 * @returns The query of the resource.
 */
export function useApplication(id: string | undefined): UseQueryResult<IApplication> {
  return usePlatformItem({
    key: ["applications", "get"],
    id,
    read: (client, itemId, options) => client.applications.get(itemId, options),
  });
}
