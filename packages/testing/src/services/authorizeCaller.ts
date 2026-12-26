import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IFakeCaller } from "../interfaces/IFakeCaller.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { authenticateCaller } from "./authenticateCaller.ts";
import { checkCallerPermission } from "./checkCallerPermission.ts";

/**
 * Authenticates the caller of the platform API (`401`) and checks that it
 * holds a permission on its tenant (`403` `permission_missing`).
 *
 * @param input - The request.
 * @param permission - The permission in SpiceDB form, `platform_manage_service_accounts`.
 * @returns The caller, or the error to answer.
 */
export async function authorizeCaller(
  input: IFakeRequest,
  permission: string,
): Promise<IResult<IFakeCaller, IFakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  const permitted = await checkCallerPermission({ state: input.state, caller: caller.value, permission });
  return permitted.isOk ? caller : permitted;
}
