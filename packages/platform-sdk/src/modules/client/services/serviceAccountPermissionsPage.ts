import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { listQuery } from "../../api/services/listQuery.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { SERVICE_ACCOUNT_PATH } from "../constants/SERVICE_ACCOUNT_PATH.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { requireId } from "./requireId.ts";
import { toDirectAssignment } from "./toDirectAssignment.ts";
import type { IAssignmentPageRequest } from "../interfaces/IAssignmentPageRequest.ts";
import type { IDirectAssignment } from "../interfaces/IDirectAssignment.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IPlatformPage } from "../interfaces/IPlatformPage.ts";

/**
 * One page of the permissions given to a service account directly.
 *
 * @param api - The openapi-fetch client of the platform.
 * @param request - The service account, page size, signal and cursor.
 * @returns The page of permissions.
 */
export async function serviceAccountPermissionsPage(
  api: IPlatformApi,
  request: IAssignmentPageRequest,
): Promise<IResult<IPlatformPage<IDirectAssignment>, IApiError>> {
  const operation = "GET /organization/service-accounts/{id}/relationships/permissions";
  const checkedId = requireId(request.id, "service account");
  if (!checkedId.isOk) return checkedId;
  const query = listQuery(request.input, request.after);
  if (!query.isOk) return query;
  return readResourcePage(
    () =>
      api.GET(`${SERVICE_ACCOUNT_PATH}/relationships/permissions`, {
        params: { path: { id: checkedId.value }, query: query.value },
        headers: jsonApiAccept,
        ...signalOption(request.input?.signal),
      }),
    operation,
    (value) => toDirectAssignment(value, { operation, type: "permissions" }),
  );
}
