import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";

/**
 * The organization of the request's host, for every member of it; anyone
 * else gets `404`.
 */
export async function readOrganization(context: RequestContext): Promise<Tenant> {
  const tenant = requestTenantOf(context);
  await assertTenantPermission(context, { permission: "platform.view_directory" });
  return tenant;
}
