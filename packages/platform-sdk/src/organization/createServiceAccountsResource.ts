import { jsonApiAccept } from "../http/jsonApiAccept.ts";
import { listOperations } from "../http/listOperations.ts";
import { listQuery } from "../http/listQuery.ts";
import { readResource } from "../http/readResource.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { signalOption } from "../http/signalOption.ts";
import { requireId } from "../http/requireId.ts";
import { toResource } from "../http/toResource.ts";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { ServiceAccountsResource } from "../interfaces/ServiceAccountsResource.ts";

/** The service accounts of the organisation (`/organization/service-accounts`), read-only. */
export function createServiceAccountsResource(api: PlatformApi): ServiceAccountsResource {
  const operation = "GET /organization/service-accounts";
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/service-accounts", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<ServiceAccount>(value, { operation, type: "service-accounts" }),
      ),
    ),
    get: (id, options) =>
      readResource<ServiceAccount>(
        () =>
          api.GET("/api/platform/v1/organization/service-accounts/{id}", {
            params: { path: { id: requireId(id, "service account") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/service-accounts/{id}", type: "service-accounts" },
      ),
  };
}
