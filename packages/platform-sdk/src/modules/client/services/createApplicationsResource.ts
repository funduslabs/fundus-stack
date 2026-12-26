import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { listQuery } from "../../api/services/listQuery.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import { listOperations } from "./listOperations.ts";
import { readResource } from "./readResource.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import { requireId } from "./requireId.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IApplicationsResource } from "../interfaces/IApplicationsResource.ts";
import { applicationSchema } from "../schemas/applicationSchema.ts";

/**
 * The OAuth applications of the organisation (`/organization/applications`), read-only.
 *
 * @param api - The platform API the requests go through.
 * @returns The applications resource.
 */
export function createApplicationsResource(api: IPlatformApi): IApplicationsResource {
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
        (value) => toResource(value, { operation, type: "applications", schema: applicationSchema }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "application");
      if (!checkedId.isOk) return checkedId;
      return readResource(
        () =>
          api.GET("/api/platform/v1/organization/applications/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/applications/{id}", type: "applications", schema: applicationSchema },
      );
    },
  };
}
