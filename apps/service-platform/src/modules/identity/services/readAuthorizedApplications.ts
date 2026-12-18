import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { AuthorizedApplication } from "../interfaces/AuthorizedApplication.ts";
import type { UserIdInput } from "../interfaces/UserIdInput.ts";
import { toAuthorizedApplications } from "./toAuthorizedApplications.ts";
import { listConsentRows } from "../repositories/listConsentRows.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Every application a user has authorised, from their consents; without
 * permission checks.
 */
export async function readAuthorizedApplications(
  context: RequestContext,
  input: UserIdInput,
): Promise<AuthorizedApplication[]> {
  const rows = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: (transaction) => listConsentRows(transaction, { userId: input.userId }),
  });
  return toAuthorizedApplications(input.userId, rows);
}
