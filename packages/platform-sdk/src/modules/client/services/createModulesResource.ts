import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { listQuery } from "../../api/services/listQuery.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import { listOperations } from "./listOperations.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import type { IModulesResource } from "../interfaces/IModulesResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import { moduleSchema } from "../schemas/moduleSchema.ts";

/** The JSON:API type of a module. */
const TYPE = "modules";

/**
 * The modules of the user interface of the organisation in their fixed order
 * (`/organization/modules`), read-only.
 *
 * @param api - The platform API the requests go through.
 * @returns The modules resource.
 */
export function createModulesResource(api: IPlatformApi): IModulesResource {
  const operation = "GET /organization/modules";
  return listOperations(async (input, after, signal) => {
    const query = listQuery(input, after);
    if (!query.isOk) return query;
    return readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/modules", {
          params: { query: query.value },
          headers: jsonApiAccept,
          ...signalOption(signal),
        }),
      operation,
      (value) => toResource(value, { operation, type: TYPE, schema: moduleSchema }),
    );
  });
}
