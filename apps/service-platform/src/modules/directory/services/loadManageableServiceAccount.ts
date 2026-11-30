import { hasResourcePermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ServiceAccount } from "../interfaces/ServiceAccount.ts";
import type { ServiceAccountInTransactionInput } from "../interfaces/ServiceAccountInTransactionInput.ts";
import { lockServiceAccount } from "../repositories/lockServiceAccount.ts";

/**
 * Loads and locks a service account the principal may change
 * (`service_account#manage`); `undefined` when it is missing or denied,
 * which both answer `404`.
 */
export async function loadManageableServiceAccount(
  context: RequestContext,
  input: ServiceAccountInTransactionInput,
): Promise<ServiceAccount | undefined> {
  const serviceAccount = await lockServiceAccount(input.transaction, input);
  if (serviceAccount === undefined) return undefined;
  const resource = { type: "service_account", id: serviceAccount.id };
  return (await hasResourcePermission(context, { resource, permission: "manage" }))
    ? serviceAccount
    : undefined;
}
