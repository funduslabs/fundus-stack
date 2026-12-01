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
import type { Permission } from "../interfaces/Permission.ts";
import type { PermissionsResource } from "../interfaces/PermissionsResource.ts";

/** The permissions of the platform and the licensed products (`/organization/permissions`) and their assignees, read-only. */
export function createPermissionsResource(api: PlatformApi): PermissionsResource {
  const operation = "GET /organization/permissions";
  const assigneesOperation = "GET /organization/permissions/{id}/relationships/assignees";
  const assigneesPage = (
    id: string,
    input: PageSizeInput | undefined,
    after: string | undefined,
  ): Promise<PlatformPage<Assignee>> =>
    readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/permissions/{id}/relationships/assignees", {
          params: { path: { id: requireId(id, "permission") }, query: listQuery(input, after) },
          headers: jsonApiAccept,
        }),
      assigneesOperation,
      (value) => toAssignee(value, assigneesOperation),
    );
  return {
    ...listOperations((input, after) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/organization/permissions", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
          }),
        operation,
        (value) => toResource<Permission>(value, { operation, type: "permissions" }),
      ),
    ),
    get: (id) =>
      readResource<Permission>(
        () =>
          api.GET("/api/platform/v1/organization/permissions/{id}", {
            params: { path: { id: requireId(id, "permission") } },
            headers: jsonApiAccept,
          }),
        { operation: "GET /organization/permissions/{id}", type: "permissions" },
      ),
    assignees: (id, input) => readPages((after) => assigneesPage(id, input, after)),
    assigneesPage: (id, input) => assigneesPage(id, input, input?.after),
  };
}
