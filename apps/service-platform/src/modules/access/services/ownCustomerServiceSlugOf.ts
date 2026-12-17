import { subjectOf } from "../../../shared/authorization/subjectOf.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { findCustomerServiceOfAccount } from "../../../repositories/findCustomerServiceOfAccount.ts";

/**
 * The slug of the customer service whose registration names the request's
 * service account, or `undefined`: the slug below which that account
 * writes and reads relationships (`x-invoices/…`).
 */
export async function ownCustomerServiceSlugOf(context: RequestContext): Promise<string | undefined> {
  const subject = subjectOf(context);
  if (subject?.type !== "service_account") return undefined;
  const customerService = await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: (transaction) => findCustomerServiceOfAccount(transaction, { serviceAccountId: subject.id }),
  });
  return customerService?.slug;
}
