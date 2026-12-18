import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The organization of the request's host, for every member of it; anyone
 * else gets `404`.
 */
export async function readOrganization(context: RequestContext): Promise<Tenant> {
  const tenant = orThrowHttpError(requestTenantOf(context));
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.view_directory" }));
  return tenant;
}
