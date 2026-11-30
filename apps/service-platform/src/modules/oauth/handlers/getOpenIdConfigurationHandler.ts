import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { openIdConfigurationOf } from "../services/openIdConfigurationOf.ts";

/**
 * `GET /.well-known/openid-configuration`: OpenID Connect Discovery of the
 * tenant, cacheable for `durations.jwksMaxAge`.
 */
export const getOpenIdConfigurationHandler: OperationHandler<"getOpenIdConfiguration"> = async (context) => ({
  status: 200,
  document: openIdConfigurationOf(context),
  headers: { "cache-control": `public, max-age=${Math.floor(context.config.durations.jwksMaxAge / 1000)}` },
});
