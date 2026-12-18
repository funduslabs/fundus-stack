import { jsonApiAccept, listQuery, signalOption } from "@fundusstack/api-client";
import { listOperations } from "./listOperations.ts";
import { readResource } from "./readResource.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import { requireId } from "./requireId.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { User } from "../interfaces/User.ts";
import type { UsersResource } from "../interfaces/UsersResource.ts";

/** The users of the organisation (`/organization/users`), read-only. */
export function createUsersResource(api: PlatformApi): UsersResource {
  const operation = "GET /organization/users";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/users", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<User>(value, { operation, type: "users" }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "user");
      if (!checkedId.isOk) return checkedId;
      return readResource<User>(
        () =>
          api.GET("/api/platform/v1/organization/users/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/users/{id}", type: "users" },
      );
    },
  };
}
