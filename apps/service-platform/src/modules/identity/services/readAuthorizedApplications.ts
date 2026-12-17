import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { AuthorizedApplication } from "../interfaces/AuthorizedApplication.ts";
import type { UserIdInput } from "../interfaces/UserIdInput.ts";
import { toAuthorizedApplications } from "../mappers/toAuthorizedApplications.ts";
import { listConsentRows } from "../repositories/listConsentRows.ts";

/**
 * Every application a user has authorised, from their consents; without
 * permission checks.
 */
export async function readAuthorizedApplications(
  context: RequestContext,
  input: UserIdInput,
): Promise<AuthorizedApplication[]> {
  const rows = await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: (transaction) => listConsentRows(transaction, { userId: input.userId }),
  });
  return toAuthorizedApplications(input.userId, rows);
}
