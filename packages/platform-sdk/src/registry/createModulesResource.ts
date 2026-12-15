import { jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import { listOperations, readResourcePage, toResource } from "../http/platformJsonApi.ts";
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
  return listOperations((input, after, signal) =>
    readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/modules", {
          params: { query: listQuery(input, after) },
          headers: jsonApiAccept,
          ...signalOption(signal),
        }),
      operation,
      (value) => toResource<Module>(value, { operation, type: TYPE }),
    ),
  );
}
