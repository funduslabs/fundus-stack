import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { listQuery } from "../../api/services/listQuery.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import { listOperations } from "./listOperations.ts";
import { readResource } from "./readResource.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import { requireId } from "./requireId.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IUsersResource } from "../interfaces/IUsersResource.ts";
import { userSchema } from "../schemas/userSchema.ts";

/**
 * The users of the organisation (`/organization/users`), read-only.
 *
 * @param api - The platform API the requests go through.
 * @returns The users resource.
 */
export function createUsersResource(api: IPlatformApi): IUsersResource {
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
        (value) => toResource(value, { operation, type: "users", schema: userSchema }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "user");
      if (!checkedId.isOk) return checkedId;
      return readResource(
        () =>
          api.GET("/api/platform/v1/organization/users/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/users/{id}", type: "users", schema: userSchema },
      );
    },
  };
}
