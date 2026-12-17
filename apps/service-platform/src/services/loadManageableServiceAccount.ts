import { assertTenantPermission } from "../shared/authorization/assertTenantPermission.ts";
import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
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
): Promise<ServiceAccount | undefined> {
  await assertTenantPermission(context, { permission: "platform.manage_service_accounts" });
  return lockServiceAccount(input.transaction, input);
}
