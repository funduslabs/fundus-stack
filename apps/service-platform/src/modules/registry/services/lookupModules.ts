import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IModuleLookupAnswer } from "../../../interfaces/IModuleLookupAnswer.ts";
import { listEnabledLocalModuleRows } from "../repositories/listEnabledLocalModuleRows.ts";
import { modulesOfTenant } from "./modulesOfTenant.ts";

/**
 * The modules of the request's tenant and the active local modules of its
 * user, for `service-gateway`: where each module's server is (the module
 * proxy) and which local addresses to allow in the Content Security Policy.
 * A local module counts only for a user who holds `platform.develop_modules`
 * now, so that a revoked right ends it at once. It checks no permission to
 * answer; the caller (the lookup middleware) has authenticated the request.
 *
 * @param context - The request context with the tenant and the principal.
 * @returns The answer, or why it could not be read.
 */
export async function lookupModules(
  context: IRequestContext,
): Promise<IResult<IModuleLookupAnswer, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const modules = await modulesOfTenant(context, { tenantId });
  const principal = context.principal;
  const developer =
    principal?.type === "user"
      ? await hasTenantPermission(context, { permission: "platform.develop_modules" })
      : ok(false);
  if (!developer.isOk) return developer;
  const localRows =
    principal?.type === "user" && developer.value
      ? await withTenantTransaction(context, {
          tenantId,
          work: (transaction) => listEnabledLocalModuleRows(transaction, { userId: principal.id }),
        })
      : [];
  return ok({
    modules: modules.map((module) => ({ slug: module.slug, source: module.source, url: module.url })),
    localModules: localRows.map((row) => ({ slug: row.slug, url: row.url })),
  });
}
