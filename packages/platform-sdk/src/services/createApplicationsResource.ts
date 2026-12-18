import { jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import { listOperations } from "./listOperations.ts";
import { readResource } from "./readResource.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import { requireId } from "./requireId.ts";
import type { Application } from "../interfaces/Application.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { ApplicationsResource } from "../interfaces/ApplicationsResource.ts";

/** The OAuth applications of the organisation (`/organization/applications`), read-only. */
export function createApplicationsResource(api: PlatformApi): ApplicationsResource {
  const operation = "GET /organization/applications";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/applications", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<Application>(value, { operation, type: "applications" }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "application");
      if (!checkedId.isOk) return checkedId;
      return readResource<Application>(
        () =>
          api.GET("/api/platform/v1/organization/applications/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/applications/{id}", type: "applications" },
      );
    },
  };
}
