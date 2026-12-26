import { spiceDbPermissionNameOf, writeRelationships } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { authorizeCaller } from "./authorizeCaller.ts";
import { fakeTenantRelationships } from "./fakeTenantRelationships.ts";
import { findServiceAccount } from "./findServiceAccount.ts";
import { serviceAccountEtagOf } from "./serviceAccountEtagOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";

/**
 * `DELETE /api/platform/v1/organization/service-accounts/{id}`: deletes a
 * service account with its permissions; its secrets and tokens stop working
 * at once. Needs `platform.manage_service_accounts` (`403`) and the account's
 * `ETag` in `If-Match` (`428` without, `412` for another); `404` for an
 * unknown account. Answers `204`.
 *
 * @param input - The request.
 * @param id - The id from the path.
 * @returns Nothing once the answer is written, or the error to answer.
 */
export async function deleteServiceAccount(
  input: IFakeRequest,
  id: string,
): Promise<IResult<void, IFakeError>> {
  const { state } = input;
  const caller = await authorizeCaller(input, "platform_manage_service_accounts");
  if (!caller.isOk) return caller;
  const found = findServiceAccount(state, { caller: caller.value, id });
  if (!found.isOk) return found;
  const serviceAccount = found.value;
  const ifMatch = input.request.headers["if-match"];
  if (ifMatch === undefined) {
    return err({
      code: "precondition_required",
      detail: "If-Match is required.",
      source: { header: "If-Match" },
    });
  }
  if (ifMatch !== serviceAccountEtagOf(serviceAccount)) {
    return err({ code: "precondition_failed", detail: "The service account has changed." });
  }
  const principal = state.principals.get(id);
  const subject = { type: "service_account", id };
  const relationships = [
    ...(principal === undefined ? [] : fakeTenantRelationships(principal)),
    ...[...serviceAccount.permissions].map((permission) => ({
      resource: { type: "tenant", id: serviceAccount.tenantId },
      relation: `assigned_${spiceDbPermissionNameOf(permission)}`,
      subject,
    })),
  ];
  const deleted = await writeRelationships(state, {
    updates: relationships.map((relationship) => ({ operation: "delete" as const, relationship })),
  });
  if (!deleted.isOk) return err(spiceDbFailure(deleted.error));
  state.serviceAccounts.delete(id);
  state.principals.delete(id);
  input.response.writeHead(204).end();
  return ok(undefined);
}
