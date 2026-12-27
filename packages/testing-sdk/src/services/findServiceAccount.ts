import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeCaller } from "../interfaces/IFakeCaller.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import type { IFakeServiceAccount } from "../interfaces/IFakeServiceAccount.ts";

/**
 * The service account of an id in the caller's organisation; `404` for an
 * unknown one and for one of another organisation alike.
 *
 * @param state - The fake platform's state.
 * @param input - The caller and the id from the path.
 * @returns The service account, or `not_found`.
 */
export function findServiceAccount(
  state: IFakePlatformState,
  input: { readonly caller: IFakeCaller; readonly id: string },
): IResult<IFakeServiceAccount, IFakeError> {
  const serviceAccount = state.serviceAccounts.get(input.id);
  if (serviceAccount === undefined || serviceAccount.tenantId !== input.caller.tenantId) {
    return err({ code: "not_found", detail: "No such service account." });
  }
  return ok(serviceAccount);
}
