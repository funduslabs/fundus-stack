import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { authorizeCaller } from "./authorizeCaller.ts";
import { findServiceAccount } from "./findServiceAccount.ts";
import { sendJson } from "./sendJson.ts";
import { serviceAccountEtagOf } from "./serviceAccountEtagOf.ts";
import { serviceAccountResourceOf } from "./serviceAccountResourceOf.ts";

/**
 * `GET /api/platform/v1/organization/service-accounts/{id}`: a service
 * account of the caller's organisation with its `ETag`, for a caller with
 * `platform.view_directory` (`403`); `404` for any other id.
 *
 * @param input - The request.
 * @param id - The id from the path.
 * @returns Nothing once the answer is written, or the error to answer.
 */
export async function getServiceAccount(input: IFakeRequest, id: string): Promise<IResult<void, IFakeError>> {
  const caller = await authorizeCaller(input, "platform_view_directory");
  if (!caller.isOk) return caller;
  const serviceAccount = findServiceAccount(input.state, { caller: caller.value, id });
  if (!serviceAccount.isOk) return serviceAccount;
  sendJson(input.response, {
    status: 200,
    headers: { etag: serviceAccountEtagOf(serviceAccount.value) },
    body: { data: serviceAccountResourceOf(serviceAccount.value) },
  });
  return ok(undefined);
}
