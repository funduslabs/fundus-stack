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
import { requireId } from "./requireId.ts";
import { toAssignee } from "./toAssignee.ts";
import type { IAssignee } from "../interfaces/IAssignee.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";
import type { IRelationshipPageRequest } from "../interfaces/IRelationshipPageRequest.ts";
import type { IRole } from "../interfaces/IRole.ts";
import type { IRolesResource } from "../interfaces/IRolesResource.ts";
import { roleSchema } from "../schemas/roleSchema.ts";

/**
 * The roles of the organisation (`/organization/roles`) and their assignees, read-only.
 *
 * @param api - The platform API the requests go through.
 * @returns The roles resource.
 */
export function createRolesResource(api: IPlatformApi): IRolesResource {
  const operation = "GET /organization/roles";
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
        (value) => toResource(value, { operation, type: "roles", schema: roleSchema }),
      );
    }),
    get: (id, options) => getRole(api, id, options),
    assignees: (id, input) => readPages((after) => assigneesPage(api, { id, input, after })),
    assigneesPage: (id, input) => assigneesPage(api, { id, input, after: input?.after }),
  };
}

/** `GET /organization/roles/{id}`: one role. */
async function getRole(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IRole, IApiError>> {
  const checkedId = requireId(id, "role");
  if (!checkedId.isOk) return checkedId;
  return readResource(
    () =>
      api.GET("/api/platform/v1/organization/roles/{id}", {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(options?.signal),
      }),
    { operation: "GET /organization/roles/{id}", type: "roles", schema: roleSchema },
  );
}

/** One page of the direct assignees of a role. */
async function assigneesPage(
  api: IPlatformApi,
  request: IRelationshipPageRequest,
): Promise<IResult<IPlatformPage<IAssignee>, IApiError>> {
  const operation = "GET /organization/roles/{id}/relationships/assignees";
  const checkedId = requireId(request.id, "role");
  if (!checkedId.isOk) return checkedId;
  const query = listQuery(request.input, request.after);
  if (!query.isOk) return query;
  return readResourcePage(
    () =>
      api.GET("/api/platform/v1/organization/roles/{id}/relationships/assignees", {
        params: { path: { id: checkedId.value }, query: query.value },
        headers: jsonApiAccept,
        ...signalOption(request.input?.signal),
      }),
    operation,
    (value) => toAssignee(value, operation),
  );
}
