import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { openIdConfigurationOf } from "./openIdConfigurationOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * `GET /.well-known/openid-configuration`: OpenID Connect Discovery of the
 * tenant, cacheable for `durations.jwksMaxAge`.
 *
 * @param context - The request.
 * @returns The answer, or `404` on a host without a tenant.
 */
export async function getOpenIdConfigurationHandler(
  context: IRequestContext,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return ok({
    status: 200,
    document: openIdConfigurationOf(tenantIssuerOf(tenant.value)),
    headers: {
      "cache-control": `public, max-age=${Math.floor(usePlatformConfig().durations.jwksMaxAge / 1000)}`,
    },
  });
}
