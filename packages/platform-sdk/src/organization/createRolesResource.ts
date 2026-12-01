import { jsonApiAccept } from "../http/jsonApiAccept.ts";
import { listOperations } from "../http/listOperations.ts";
import { listQuery } from "../http/listQuery.ts";
import { readPages } from "../http/readPages.ts";
import { readResource } from "../http/readResource.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { requireId } from "../http/requireId.ts";
import { toAssignee } from "../http/toAssignee.ts";
import { toResource } from "../http/toResource.ts";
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
  const assigneesPage = (
    id: string,
    input: PageSizeInput | undefined,
    after: string | undefined,
  ): Promise<PlatformPage<Assignee>> =>
    readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/roles/{id}/relationships/assignees", {
          params: { path: { id: requireId(id, "role") }, query: listQuery(input, after) },
          headers: jsonApiAccept,
        }),
      assigneesOperation,
      (value) => toAssignee(value, assigneesOperation),
    );
  return {
    ...listOperations((input, after) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/roles", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
          }),
        operation,
        (value) => toResource<Role>(value, { operation, type: "roles" }),
      ),
    ),
    get: (id) =>
      readResource<Role>(
        () =>
          api.GET("/api/platform/v1/organization/roles/{id}", {
            params: { path: { id: requireId(id, "role") } },
            headers: jsonApiAccept,
          }),
        { operation: "GET /organization/roles/{id}", type: "roles" },
      ),
    assignees: (id, input) => readPages((after) => assigneesPage(id, input, after)),
    assigneesPage: (id, input) => assigneesPage(id, input, input?.after),
  };
}
