import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ModuleLookupAnswer } from "../../../interfaces/ModuleLookupAnswer.ts";
import { listEnabledLocalModuleRows } from "../repositories/listEnabledLocalModuleRows.ts";
import { modulesOfTenant } from "./modulesOfTenant.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The modules of the request's tenant and the active local modules of its
 * user, for `service-gateway`: where each module's server is (the module
 * proxy) and which local addresses to allow in the Content Security Policy.
 * A local module counts only for a user who holds `platform.develop_modules`
 * now, so that a revoked right ends it at once. It checks no permission to
 * answer; the caller (the lookup middleware) has authenticated the request.
 */
export async function lookupModules(context: RequestContext): Promise<ModuleLookupAnswer> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const modules = await modulesOfTenant(context, { tenantId });
  const principal = context.principal;
  const localRows =
    principal?.type === "user" &&
    orThrowHttpError(await hasTenantPermission(context, { permission: "platform.develop_modules" }))
      ? await withTenantTransaction(context, {
          tenantId,
          work: (transaction) => listEnabledLocalModuleRows(transaction, { userId: principal.id }),
        })
      : [];
  return {
    modules: modules.map((module) => ({ slug: module.slug, source: module.source, url: module.url })),
    localModules: localRows.map((row) => ({ slug: row.slug, url: row.url })),
  };
}
