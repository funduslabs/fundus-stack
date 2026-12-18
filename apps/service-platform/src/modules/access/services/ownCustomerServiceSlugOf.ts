import { subjectOf } from "../../../services/subjectOf.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findCustomerServiceOfAccount } from "../../../repositories/findCustomerServiceOfAccount.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The slug of the customer service whose registration names the request's
 * service account, or `undefined`: the slug below which that account
 * writes and reads relationships (`x-invoices/…`).
 */
export async function ownCustomerServiceSlugOf(context: RequestContext): Promise<string | undefined> {
  const subject = subjectOf(context);
  if (subject?.type !== "service_account") return undefined;
  const customerService = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: (transaction) => findCustomerServiceOfAccount(transaction, { serviceAccountId: subject.id }),
  });
  return customerService?.slug;
}
