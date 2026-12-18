import { jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import { listOperations } from "../http/listOperations.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { toResource } from "../http/toResource.ts";
import type { Module } from "../interfaces/Module.ts";
import type { ModulesResource } from "../interfaces/ModulesResource.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";

/** The JSON:API type of a module. */
const TYPE = "modules";

/**
 * The modules of the user interface of the organisation in their fixed order
 * (`/organization/modules`), read-only.
 */
export function createModulesResource(api: PlatformApi): ModulesResource {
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
      (value) => toResource<Module>(value, { operation, type: TYPE }),
    );
  });
}
