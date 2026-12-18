import { type IResult } from "@fundusstack/core";
import {
  type IApiError,
  jsonApiAccept,
  listQuery,
  type IRequestSettings,
  signalOption,
} from "@fundusstack/api-client";
import { listOperations } from "./listOperations.ts";
import { readPages } from "./readPages.ts";
import { readResource } from "./readResource.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import { requireId } from "./requireId.ts";
import { toAssignee } from "./toAssignee.ts";
import type { Assignee } from "../interfaces/Assignee.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { Role } from "../interfaces/Role.ts";
import type { RolesResource } from "../interfaces/RolesResource.ts";

/** The roles of the organisation (`/organization/roles`) and their assignees, read-only. */
export function createRolesResource(api: PlatformApi): RolesResource {
  const operation = "GET /organization/roles";
  const assigneesOperation = "GET /organization/roles/{id}/relationships/assignees";
  /** One page of the direct assignees of a role. */
  const assigneesPage = async (
    id: string,
    input: (PageSizeInput & IRequestSettings) | undefined,
    after: string | undefined,
  ): Promise<IResult<PlatformPage<Assignee>, IApiError>> => {
    const checkedId = requireId(id, "role");
    if (!checkedId.isOk) return checkedId;
    const query = listQuery(input, after);
    if (!query.isOk) return query;
    return readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/roles/{id}/relationships/assignees", {
          params: { path: { id: checkedId.value }, query: query.value },
          headers: jsonApiAccept,
          ...signalOption(input?.signal),
        }),
      assigneesOperation,
      (value) => toAssignee(value, assigneesOperation),
    );
  };
  return {
    ...listOperations(async (input, after, signal) => {
      const query = listQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/roles", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<Role>(value, { operation, type: "roles" }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "role");
      if (!checkedId.isOk) return checkedId;
      return readResource<Role>(
        () =>
          api.GET("/api/platform/v1/organization/roles/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/roles/{id}", type: "roles" },
      );
    },
    assignees: (id, input) => readPages((after) => assigneesPage(id, input, after)),
    assigneesPage: (id, input) => assigneesPage(id, input, input?.after),
  };
}
