import { FundusError } from "@fundusstack/core";
import { findTenantByHost, type Tenant } from "../../modules/tenancy/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import type { ServerVariable } from "./interfaces/ServerVariable.ts";
import { isOperatorHost } from "../../shared/isOperatorHost.ts";

/**
 * Resolves the tenant from the `Host` header (ADR G-0011 §5.3) and checks
 * that an operation served on `servers` is served on that host. Returns the
 * active tenant whose stored address is the host, and `undefined` on the
 * operator address. An unknown host, an unknown or suspended tenant or an
 * operation of the other kind of host is `404` `not_found`; a suspended
 * tenant's origin serves nothing until an operator reactivates it. So does
 * the origin of a tenant that is marked for deletion or being deleted,
 * except that with `beingDeleted` the latter serves the operations with which
 * the services confirm the deletion.
 */
export async function resolveHostTenant(
  context: RequestContext,
  input: { readonly servers: readonly ServerVariable[]; readonly beingDeleted?: boolean },
): Promise<Tenant | undefined> {
  const { servers } = input;
  const host = context.url.host.toLowerCase();
  if (isOperatorHost(context.config, host)) {
    if (servers.includes("operatorHost")) return undefined;
    throw notServedHere(context);
  }
  if (!servers.includes("tenantHost")) throw notServedHere(context);
  const tenant = await findTenantByHost(context, { host });
  const served =
    tenant?.status === "active" || (input.beingDeleted === true && tenant?.status === "being_deleted");
  if (tenant === undefined || !served) throw notServedHere(context);
  return tenant;
}

/** The `404` for a host that does not serve the operation. */
export function notServedHere(context: RequestContext): FundusError {
  return new FundusError("not_found", `${context.url.pathname} is not served at ${context.url.hostname}.`, {
    status: 404,
  });
}
