import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IModuleCheckLookupAnswer } from "../../../interfaces/IModuleCheckLookupAnswer.ts";
import { listRegisteredCustomerModuleRows } from "../repositories/listRegisteredCustomerModuleRows.ts";

/** The answer to anyone but a user who holds `platform.manage_modules`. */
const FORBIDDEN: IRequestError = {
  code: "forbidden",
  detail: "Checking a module needs platform.manage_modules.",
} as const;

/**
 * Every customer module of the request's tenant, active or switched off, for
 * `service-gateway`: where each module's server is, so that the module proxy
 * serves it to the administration for its checks before it is switched on
 * (`Module federation.md`, Registration). Only a user who holds
 * `platform.manage_modules` now gets it; anyone else is `403`, because the
 * module of a switched-off registration has not passed its checks.
 *
 * @param context - The request context with the tenant and the principal.
 * @returns The answer, `forbidden`, or why it could not be read.
 */
export async function lookupModuleChecks(
  context: IRequestContext,
): Promise<IResult<IModuleCheckLookupAnswer, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  if (context.principal?.type !== "user") return err(FORBIDDEN);
  const manager = await hasTenantPermission(context, { permission: "platform.manage_modules" });
  if (!manager.isOk) return manager;
  if (!manager.value) return err(FORBIDDEN);
  const rows = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => listRegisteredCustomerModuleRows(transaction),
  });
  return ok({ modules: rows.map((row) => ({ slug: row.slug, url: row.url })) });
}
