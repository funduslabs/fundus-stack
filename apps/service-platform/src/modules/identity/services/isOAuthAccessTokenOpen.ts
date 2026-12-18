import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { WorkContext } from "../../../interfaces/WorkContext.ts";
import type { OAuthAccessTokenOfTenantInput } from "../interfaces/OAuthAccessTokenOfTenantInput.ts";
import { isAccessTokenOpen } from "../repositories/isAccessTokenOpen.ts";

/**
 * Whether an OAuth access token of a tenant is still open: not expired or
 * revoked, of a grant that is not revoked and an application that is not
 * blocked.
 */
export function isOAuthAccessTokenOpen(
  context: WorkContext,
  input: OAuthAccessTokenOfTenantInput,
): Promise<boolean> {
  return withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => isAccessTokenOpen(transaction, input),
  });
}
