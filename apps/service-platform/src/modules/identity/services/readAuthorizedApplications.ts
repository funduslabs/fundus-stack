import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { AuthorizedApplication } from "../interfaces/AuthorizedApplication.ts";
import type { UserIdInput } from "../interfaces/UserIdInput.ts";
import { toAuthorizedApplications } from "./toAuthorizedApplications.ts";
import { listConsentRows } from "../repositories/listConsentRows.ts";

/**
 * Every application a user has authorised, from their consents; without
 * permission checks.
 *
 * @param context - The context of the request.
 * @param input - The user.
 * @returns The applications, or `404` on a host without an organization.
 */
export async function readAuthorizedApplications(
  context: RequestContext,
  input: UserIdInput,
): Promise<IResult<AuthorizedApplication[], IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const rows = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => listConsentRows(transaction, { userId: input.userId }),
  });
  return ok(toAuthorizedApplications(input.userId, rows));
}
