import { jsonApiAccept } from "../http/jsonApiAccept.ts";
import { listOperations } from "../http/listOperations.ts";
import { listQuery } from "../http/listQuery.ts";
import { readResource } from "../http/readResource.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { signalOption } from "../http/signalOption.ts";
import { requireId } from "../http/requireId.ts";
import { toResource } from "../http/toResource.ts";
import type { Application } from "../interfaces/Application.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { ApplicationsResource } from "../interfaces/ApplicationsResource.ts";

/** The OAuth applications of the organisation (`/organization/applications`), read-only. */
export function createApplicationsResource(api: PlatformApi): ApplicationsResource {
  const operation = "GET /organization/applications";
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/applications", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<Application>(value, { operation, type: "applications" }),
      ),
    ),
    get: (id, options) =>
      readResource<Application>(
        () =>
          api.GET("/api/platform/v1/organization/applications/{id}", {
            params: { path: { id: requireId(id, "application") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/applications/{id}", type: "applications" },
      ),
  };
}
