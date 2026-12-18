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
  const assigneesPage = async (
    id: string,
    input: (PageSizeInput & RequestOptions) | undefined,
    after: string | undefined,
  ): Promise<IResult<PlatformPage<Assignee>, ApiError>> => {
    const checkedId = requirePermissionId(id);
    if (!checkedId.isOk) return checkedId;
    const query = listQuery(input, after);
    if (!query.isOk) return query;
    return readResourcePage(
      () =>
        api.GET("/api/platform/v1/organization/permissions/{id}/relationships/assignees", {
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
          api.GET("/api/platform/v1/organization/permissions", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<Permission>(value, { operation, type: "permissions" }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requirePermissionId(id);
      if (!checkedId.isOk) return checkedId;
      return readResource<Permission>(
        () =>
          api.GET("/api/platform/v1/organization/permissions/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/permissions/{id}", type: "permissions" },
      );
    },
    assignees: (id, input) => readPages((after) => assigneesPage(id, input, after)),
    assigneesPage: (id, input) => assigneesPage(id, input, input?.after),
  };
}
