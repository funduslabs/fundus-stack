import { type IResult } from "@fundusstack/core";
import {
  type ApiError,
  jsonApiAccept,
  listQuery,
  type RequestOptions,
  signalOption,
} from "@fundusstack/api-client";
import { listOperations } from "../http/listOperations.ts";
import { readPages } from "../http/readPages.ts";
import { readResource } from "../http/readResource.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { toResource } from "../http/toResource.ts";
import { requireId } from "../http/requireId.ts";
import { toAssignee } from "../http/toAssignee.ts";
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
    input: (PageSizeInput & RequestOptions) | undefined,
    after: string | undefined,
  ): Promise<IResult<PlatformPage<Assignee>, ApiError>> => {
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
