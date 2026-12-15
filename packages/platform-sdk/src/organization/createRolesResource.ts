import { jsonApiAccept, listQuery, type RequestOptions, signalOption } from "@fundusstack/api-client";
import {
  listOperations,
  readPages,
  readResource,
  readResourcePage,
  toResource,
} from "../http/platformJsonApi.ts";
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
  const assigneesPage = (
    id: string,
    input: (PageSizeInput & RequestOptions) | undefined,
    after: string | undefined,
  ): Promise<PlatformPage<Assignee>> =>
    readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/roles/{id}/relationships/assignees", {
          params: { path: { id: requireId(id, "role") }, query: listQuery(input, after) },
          headers: jsonApiAccept,
          ...signalOption(input?.signal),
        }),
      assigneesOperation,
      (value) => toAssignee(value, assigneesOperation),
    );
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/roles", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<Role>(value, { operation, type: "roles" }),
      ),
    ),
    get: (id, options) =>
      readResource<Role>(
        () =>
          api.GET("/api/platform/v1/organization/roles/{id}", {
            params: { path: { id: requireId(id, "role") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/roles/{id}", type: "roles" },
      ),
    assignees: (id, input) => readPages((after) => assigneesPage(id, input, after)),
    assigneesPage: (id, input) => assigneesPage(id, input, input?.after),
  };
}
