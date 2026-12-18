import { jsonApiAccept, signalOption, type IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import { SERVICE_ACCOUNT_PATH } from "../constants/SERVICE_ACCOUNT_PATH.ts";
import { requireId } from "./requireId.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IVersionedServiceAccount } from "../interfaces/IVersionedServiceAccount.ts";
import { readServiceAccount } from "./readServiceAccount.ts";

/**
 * Reads a service account and the answer it came in, for its `ETag`.
 *
 * @param api - The openapi-fetch client of the platform.
 * @param id - The id of the service account.
 * @param signal - Aborts the request.
 * @returns The service account with its `ETag`.
 */
export async function readServiceAccountById(
  api: IPlatformApi,
  id: string,
  signal?: AbortSignal,
): Promise<IResult<IVersionedServiceAccount, IApiError>> {
  const checkedId = requireId(id, "service account");
  if (!checkedId.isOk) return checkedId;
  return readServiceAccount(
    () =>
      api.GET(SERVICE_ACCOUNT_PATH, {
        params: { path: { id: checkedId.value } },
        headers: jsonApiAccept,
        ...signalOption(signal),
      }),
    "GET /organization/service-accounts/{id}",
  );
}
