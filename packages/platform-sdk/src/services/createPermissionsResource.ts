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
import { requirePermissionId } from "./requirePermissionId.ts";
import { toAssignee } from "./toAssignee.ts";
import type { IAssignee } from "../interfaces/IAssignee.ts";
import type { IPageSize } from "../interfaces/IPageSize.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { IPermission } from "../interfaces/IPermission.ts";
import type { IPermissionsResource } from "../interfaces/IPermissionsResource.ts";

/** The permissions of the platform and every installed product (`/organization/permissions`) and their assignees, read-only. */
export function createPermissionsResource(api: IPlatformApi): IPermissionsResource {
  const operation = "GET /organization/permissions";
  const assigneesOperation = "GET /organization/permissions/{id}/relationships/assignees";
  /** One page of the direct assignees of a permission. */
  const assigneesPage = async (
    id: string,
    input: (IPageSize & IRequestSettings) | undefined,
    after: string | undefined,
  ): Promise<IResult<IPlatformPage<IAssignee>, IApiError>> => {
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
        (value) => toResource<IPermission>(value, { operation, type: "permissions" }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requirePermissionId(id);
      if (!checkedId.isOk) return checkedId;
      return readResource<IPermission>(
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
