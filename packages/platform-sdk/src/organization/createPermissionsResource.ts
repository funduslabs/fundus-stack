import { jsonApiAccept, listQuery, type RequestOptions, signalOption } from "@fundusstack/api-client";
import {
  listOperations,
  readPages,
  readResource,
  readResourcePage,
  toResource,
} from "../http/platformJsonApi.ts";
import { requirePermissionId } from "../http/requirePermissionId.ts";
import { toAssignee } from "../http/toAssignee.ts";
import type { Assignee } from "../interfaces/Assignee.ts";
import type { PageSizeInput } from "../interfaces/PageSizeInput.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import type { Permission } from "../interfaces/Permission.ts";
import type { PermissionsResource } from "../interfaces/PermissionsResource.ts";

/** The permissions of the platform and every installed product (`/organization/permissions`) and their assignees, read-only. */
export function createPermissionsResource(api: PlatformApi): PermissionsResource {
  const operation = "GET /organization/permissions";
  const assigneesOperation = "GET /organization/permissions/{id}/relationships/assignees";
  /** One page of the direct assignees of a permission. */
  const assigneesPage = (
    id: string,
    input: (PageSizeInput & RequestOptions) | undefined,
    after: string | undefined,
  ): Promise<PlatformPage<Assignee>> =>
    readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/permissions/{id}/relationships/assignees", {
          params: { path: { id: requirePermissionId(id) }, query: listQuery(input, after) },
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
          api.GET("/api/platform/v1/organization/permissions", {
            params: { query: listQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<Permission>(value, { operation, type: "permissions" }),
      ),
    ),
    get: (id, options) =>
      readResource<Permission>(
        () =>
          api.GET("/api/platform/v1/organization/permissions/{id}", {
            params: { path: { id: requirePermissionId(id) } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/permissions/{id}", type: "permissions" },
      ),
    assignees: (id, input) => readPages((after) => assigneesPage(id, input, after)),
    assigneesPage: (id, input) => assigneesPage(id, input, input?.after),
  };
}
