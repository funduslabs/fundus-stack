import { type IResult, ok } from "@fundusstack/core";
import type { OperationResult, RequestError } from "@fundusstack/server";
import { openIdConfigurationOf } from "./openIdConfigurationOf.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";

/**
 * `GET /.well-known/openid-configuration`: OpenID Connect Discovery of the
 * tenant, cacheable for `durations.jwksMaxAge`.
 *
 * @param context - The request.
 * @returns The answer, or `404` on a host without a tenant.
 */
export async function getOpenIdConfigurationHandler(
  context: RequestContext,
): Promise<IResult<OperationResult, RequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return ok({
    status: 200,
    document: openIdConfigurationOf(tenantIssuerOf(context, tenant.value)),
    headers: { "cache-control": `public, max-age=${Math.floor(context.config.durations.jwksMaxAge / 1000)}` },
  });
}
