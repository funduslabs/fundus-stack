import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { authorizeCaller } from "./authorizeCaller.ts";
import { findServiceAccount } from "./findServiceAccount.ts";

/**
 * `DELETE /api/platform/v1/organization/service-accounts/{serviceAccountId}/service-account-credentials/{id}`:
 * revokes a credential at once, with every access token it got. Needs
 * `platform.manage_service_accounts` (`403`); an unknown account or
 * credential is `404`. Answers `204`.
 *
 * @param input - The request.
 * @param ids - The ids of the service account and the credential from the path.
 * @returns Nothing once the answer is written, or the error to answer.
 */
export async function deleteServiceAccountCredential(
  input: IFakeRequest,
  ids: { readonly serviceAccountId: string; readonly id: string },
): Promise<IResult<void, IFakeError>> {
  const { state } = input;
  const caller = await authorizeCaller(input, "platform_manage_service_accounts");
  if (!caller.isOk) return caller;
  const serviceAccount = findServiceAccount(state, { caller: caller.value, id: ids.serviceAccountId });
  if (!serviceAccount.isOk) return serviceAccount;
  if (!serviceAccount.value.credentials.delete(ids.id)) {
    return err({ code: "not_found", detail: "No such credential." });
  }
  for (const [token, issued] of state.tokens) {
    if (issued.credentialId === ids.id) state.tokens.delete(token);
  }
  input.response.writeHead(204).end();
  return ok(undefined);
}
