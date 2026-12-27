import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * The organization of the request's host, for every member of it; anyone
 * else gets `404`.
 *
 * @param context - The request context.
 * @returns The organization, or why the caller may not see it.
 */
export async function readOrganization(context: IRequestContext): Promise<IResult<ITenant, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.view_directory" });
  return permitted.isOk ? tenant : permitted;
}
