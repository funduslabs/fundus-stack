import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "./assertTenantPermission.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IServiceAccount } from "../interfaces/IServiceAccount.ts";
import type { ILoadManageableServiceAccountArgs } from "../interfaces/ILoadManageableServiceAccountArgs.ts";
import { lockServiceAccount } from "../repositories/lockServiceAccount.ts";

/**
 * Loads and locks a service account for a change, which needs
 * `platform.manage_service_accounts` (`403`); `undefined` when the
 * organization has no such account (`404`).
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The transaction and the id of the service account.
 * @returns The locked account or `undefined`, or `permission_missing`.
 */
export async function loadManageableServiceAccount(
  context: IRequestContext,
  input: ILoadManageableServiceAccountArgs,
): Promise<IResult<IServiceAccount | undefined, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_service_accounts" });
  if (!permitted.isOk) return permitted;
  return ok(await lockServiceAccount(input.transaction, input));
}
