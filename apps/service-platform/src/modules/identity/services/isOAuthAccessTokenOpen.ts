import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IIsOAuthAccessTokenOpenArgs } from "../interfaces/IIsOAuthAccessTokenOpenArgs.ts";
import { isAccessTokenOpen } from "../repositories/isAccessTokenOpen.ts";

/**
 * Whether an OAuth access token of a tenant is still open: not expired or
 * revoked, of a grant that is not revoked and an application that is not
 * blocked.
 *
 * @param context - The work context the tenant transaction is opened with.
 * @param input - The tenant, the id of the token and the moment it must still be open.
 * @returns `true` while the token is open.
 */
export function isOAuthAccessTokenOpen(
  context: IWorkContext,
  input: IIsOAuthAccessTokenOpenArgs,
): Promise<boolean> {
  return withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => isAccessTokenOpen(transaction, input),
  });
}
