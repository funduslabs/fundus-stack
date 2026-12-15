import type { OperationResult } from "@fundusstack/server";
import { openIdConfigurationOf } from "../services/openIdConfigurationOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * `GET /.well-known/openid-configuration`: OpenID Connect Discovery of the
 * tenant, cacheable for `durations.jwksMaxAge`.
 */
export async function getOpenIdConfigurationHandler(context: RequestContext): Promise<OperationResult> {
  return {
    status: 200,
    document: openIdConfigurationOf(context),
    headers: { "cache-control": `public, max-age=${Math.floor(context.config.durations.jwksMaxAge / 1000)}` },
  };
}
