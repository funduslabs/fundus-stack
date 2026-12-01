import { jsonApiAccept } from "../http/jsonApiAccept.ts";
import { listOperations } from "../http/listOperations.ts";
import { listQuery } from "../http/listQuery.ts";
import { readResource } from "../http/readResource.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { signalOption } from "../http/signalOption.ts";
import { requireId } from "../http/requireId.ts";
import { toResource } from "../http/toResource.ts";
import type { License } from "../interfaces/License.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { LicensesResource } from "../interfaces/LicensesResource.ts";

/** The product licenses of the organisation (`/organization/licenses`), read-only. */
export function createLicensesResource(api: PlatformApi): LicensesResource {
  const operation = "GET /organization/licenses";
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/licenses", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<License>(value, { operation, type: "licenses" }),
      ),
    ),
    get: (id, options) =>
      readResource<License>(
        () =>
          api.GET("/api/platform/v1/organization/licenses/{id}", {
            params: { path: { id: requireId(id, "license") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/licenses/{id}", type: "licenses" },
      ),
  };
}
