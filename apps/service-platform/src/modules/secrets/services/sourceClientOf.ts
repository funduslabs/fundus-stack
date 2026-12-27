import type { IResult } from "@fundusstack/platform-sdk/core";
import {
  createSecretSourceClient,
  type ISecretSourceClient,
  isInternalAddress,
} from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { PLATFORM_SLUG } from "../../../constants/PLATFORM_SLUG.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";
import { fetchSource } from "./fetchSource.ts";

/**
 * The client of a source for a tenant. Every call carries a JWT of the
 * platform: `iss` the issuer of the tenant, `aud` the URL of the source,
 * with `tenantId`, valid for a minute at most.
 *
 * @param tenant - The tenant the source belongs to.
 * @param source - The source.
 * @returns The client, or `invalid_config` when the stored URL is no longer usable.
 */
export function sourceClientOf(
  tenant: ITenant,
  source: Pick<ISecretSource, "url">,
): IResult<ISecretSourceClient, IRequestError> {
  const { durations, secretSources } = usePlatformConfig();
  return createSecretSourceClient({
    url: source.url,
    token: async ({ audience }) => {
      const jwt = await signServiceJwt({
        issuer: tenantIssuerOf(tenant),
        subject: PLATFORM_SLUG,
        clientId: PLATFORM_SLUG,
        audience,
        tenantId: tenant.id,
      });
      if (jwt.isOk) return jwt.value.token;
      return Promise.reject(new Error("No JWT for the source.", { cause: jwt.error }));
    },
    fetch: (url, init) => fetchSource({ tenant, source }, url, init),
    timeout: durations.secretSourceTimeout,
    isInternalAddress: (url) => secretSources.isHttpAllowed || isInternalAddress(url),
  });
}
