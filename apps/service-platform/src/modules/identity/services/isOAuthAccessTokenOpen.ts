import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { OAuthAccessTokenOfTenantInput } from "../interfaces/OAuthAccessTokenOfTenantInput.ts";
import { isAccessTokenOpen } from "../repositories/isAccessTokenOpen.ts";

/**
 * Whether an OAuth access token of a tenant is still open: not expired or
 * revoked, of a grant that is not revoked and an application that is not
 * blocked.
 */
export function isOAuthAccessTokenOpen(
  context: ApplicationContext,
  input: OAuthAccessTokenOfTenantInput,
): Promise<boolean> {
  return withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: (transaction) => isAccessTokenOpen(transaction, input),
  });
}
