import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IAuthorizedApplication } from "../interfaces/IAuthorizedApplication.ts";
import type { IUserId } from "../interfaces/IUserId.ts";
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
  context: IRequestContext,
  input: IUserId,
): Promise<IResult<IAuthorizedApplication[], IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const rows = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => listConsentRows(transaction, { userId: input.userId }),
  });
  return ok(toAuthorizedApplications(input.userId, rows));
}
