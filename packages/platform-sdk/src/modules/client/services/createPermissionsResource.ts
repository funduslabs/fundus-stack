import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { listQuery } from "../../api/services/listQuery.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import { listOperations } from "./listOperations.ts";
import { readPages } from "./readPages.ts";
import { readResource } from "./readResource.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import { requirePermissionId } from "./requirePermissionId.ts";
import { toAssignee } from "./toAssignee.ts";
import type { IAssignee } from "../interfaces/IAssignee.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { IPermission } from "../interfaces/IPermission.ts";
import type { IPermissionsResource } from "../interfaces/IPermissionsResource.ts";
import type { IRelationshipPageRequest } from "../interfaces/IRelationshipPageRequest.ts";
import { permissionSchema } from "../schemas/permissionSchema.ts";

/**
 * The permissions of the platform and every installed product (`/organization/permissions`) and their assignees, read-only.
 *
 * @param api - The platform API the requests go through.
 * @returns The permissions resource.
 */
export function createPermissionsResource(api: IPlatformApi): IPermissionsResource {
  const operation = "GET /organization/permissions";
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
        (value) => toResource(value, { operation, type: "permissions", schema: permissionSchema }),
      );
    }),
    get: (id, options) => getPermission(api, id, options),
    assignees: (id, input) => readPages((after) => assigneesPage(api, { id, input, after })),
    assigneesPage: (id, input) => assigneesPage(api, { id, input, after: input?.after }),
  };
}

/** `GET /organization/permissions/{id}`: one permission. */
async function getPermission(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IPermission, IApiError>> {
  const checkedId = requirePermissionId(id);
  if (!checkedId.isOk) return checkedId;
  return readResource(
    () =>
      api.GET("/api/platform/v1/organization/permissions/{id}", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    { operation: "GET /organization/permissions/{id}", type: "permissions", schema: permissionSchema },
  );
}

/** One page of the direct assignees of a permission. */
async function assigneesPage(
  api: IPlatformApi,
  request: IRelationshipPageRequest,
): Promise<IResult<IPlatformPage<IAssignee>, IApiError>> {
  const operation = "GET /organization/permissions/{id}/relationships/assignees";
  const checkedId = requirePermissionId(request.id);
  if (!checkedId.isOk) return checkedId;
  const query = listQuery(request.input, request.after);
  if (!query.isOk) return query;
  return readResourcePage(
    () =>
      api.GET("/api/platform/v1/organization/permissions/{id}/relationships/assignees", {
        params: { path: { id: checkedId.value }, query: query.value },
        headers: jsonApiAccept,
        ...signalOption(request.input?.signal),
      }),
    operation,
    (value) => toAssignee(value, operation),
  );
}
