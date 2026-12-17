import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { TenantIdInput } from "../../../interfaces/TenantIdInput.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { withUnconfirmedServices } from "./withUnconfirmedServices.ts";

/**
 * Reads one tenant; an unknown id is `404`.
 */
export async function readTenant(context: RequestContext, input: TenantIdInput): Promise<Tenant> {
  const tenant = await findTenantById(context, input);
  if (tenant === undefined) throw new FundusError("not_found", "The tenant does not exist.", { status: 404 });
  return withUnconfirmedServices(context, tenant);
}
