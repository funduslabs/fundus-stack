import { jsonApiAccept, listQuery, signalOption, type ApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import { SERVICE_ACCOUNT_PATH } from "../constants/SERVICE_ACCOUNT_PATH.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { requireId } from "../http/requireId.ts";
import { toDirectAssignment } from "../http/toDirectAssignment.ts";
import type { AssignmentPageRequest } from "../interfaces/AssignmentPageRequest.ts";
import type { DirectAssignment } from "../interfaces/DirectAssignment.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";

/**
 * One page of the permissions given to a service account directly.
 *
 * @param api - The openapi-fetch client of the platform.
 * @param request - The service account, page size, signal and cursor.
 * @returns The page of permissions.
 */
export async function serviceAccountPermissionsPage(
  api: PlatformApi,
  request: AssignmentPageRequest,
): Promise<IResult<PlatformPage<DirectAssignment>, ApiError>> {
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
