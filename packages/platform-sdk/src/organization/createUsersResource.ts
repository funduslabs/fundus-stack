import { jsonApiAccept } from "../http/jsonApiAccept.ts";
import { listOperations } from "../http/listOperations.ts";
import { listQuery } from "../http/listQuery.ts";
import { readResource } from "../http/readResource.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { signalOption } from "../http/signalOption.ts";
import { requireId } from "../http/requireId.ts";
import { toResource } from "../http/toResource.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { User } from "../interfaces/User.ts";
import type { UsersResource } from "../interfaces/UsersResource.ts";

/** The users of the organisation (`/organization/users`), read-only. */
export function createUsersResource(api: PlatformApi): UsersResource {
  const operation = "GET /organization/users";
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/users", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<User>(value, { operation, type: "users" }),
      ),
    ),
    get: (id, options) =>
      readResource<User>(
        () =>
          api.GET("/api/platform/v1/organization/users/{id}", {
            params: { path: { id: requireId(id, "user") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/users/{id}", type: "users" },
      ),
  };
}
