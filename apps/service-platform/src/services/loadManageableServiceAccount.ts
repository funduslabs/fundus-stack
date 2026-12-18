import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { assertTenantPermission } from "./assertTenantPermission.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { ServiceAccountInTransactionInput } from "../interfaces/ServiceAccountInTransactionInput.ts";
import { lockServiceAccount } from "../repositories/lockServiceAccount.ts";

/**
 * Loads and locks a service account for a change, which needs
 * `platform.manage_service_accounts` (`403`); `undefined` when the
 * organization has no such account (`404`).
 */
export async function loadManageableServiceAccount(
  context: RequestContext,
  input: ServiceAccountInTransactionInput,
): Promise<IResult<ServiceAccount | undefined, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_service_accounts" });
  if (!permitted.isOk) return permitted;
  return ok(await lockServiceAccount(input.transaction, input));
}
