import { jsonApiAccept, listQuery, signalOption } from "@funduslabs/api-client";
import { listOperations, readResource, readResourcePage, toResource } from "../http/platformJsonApi.ts";
import { requireId } from "../http/requireId.ts";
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
