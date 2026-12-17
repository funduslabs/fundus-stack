import { FundusError } from "@fundusstack/core";
import { findTenantByHost } from "../../repositories/findTenantByHost.ts";
import type { Tenant } from "../../interfaces/Tenant.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { isInternalHost } from "../../shared/isInternalHost.ts";
import { isOperatorHost } from "../../shared/isOperatorHost.ts";

/**
 * The tenant of a public operation or one of the authorisation server, the
 * only ones that take it from `Host` (note "Tenancy", Addressing): the
 * tenant whose stored address is the host, when it is active (with
 * `beingDeleted`, also when it is being deleted). The operator address and
 * the internal address have none (`undefined`). Any other host is `404`;
 * `service-gateway` answers it before, and decides which operations each
 * kind of address reaches.
 */
export async function tenantOfAddress(
  context: RequestContext,
  options: { readonly beingDeleted: boolean },
): Promise<Tenant | undefined> {
  const host = context.url.host.toLowerCase();
  if (isOperatorHost(context.config, host) || isInternalHost(context.config, host)) return undefined;
  const tenant = await findTenantByHost(context, { host });
  const served = tenant?.status === "active" || (options.beingDeleted && tenant?.status === "being_deleted");
  if (tenant === undefined || !served) {
    throw new FundusError("not_found", `No operation has the path ${context.url.pathname}.`, { status: 404 });
  }
  return tenant;
}
