import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { subjectOf } from "../../../services/subjectOf.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findCustomerServiceOfAccount } from "../../../repositories/findCustomerServiceOfAccount.ts";

/**
 * The slug of the customer service whose registration names the request's
 * service account, or `undefined`: the slug below which that account
 * writes and reads relationships (`x-invoices/…`).
 *
 * @param context - The request.
 * @returns The slug or `undefined`, or `404` when the host has no organization.
 */
export async function ownCustomerServiceSlugOf(
  context: IRequestContext,
): Promise<IResult<string | undefined, IRequestError>> {
  const subject = subjectOf(context);
  if (subject?.type !== "service_account") return ok(undefined);
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const customerService = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findCustomerServiceOfAccount(transaction, { serviceAccountId: subject.id }),
  });
  return ok(customerService?.slug);
}
