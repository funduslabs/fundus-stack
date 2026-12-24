import { PLATFORM_SLUG } from "../../../constants/PLATFORM_SLUG.ts";
import type { IInstallationServicePrincipal } from "../../../interfaces/IInstallationServicePrincipal.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { isDemoService } from "../../../services/isDemoService.ts";
import { operatorIssuerOf } from "../../../services/operatorIssuerOf.ts";
import { verifyServiceJwt } from "../../../services/verifyServiceJwt.ts";

/**
 * Authenticates the JWT for the installation of the service that manages the
 * demos (`issueInstallationToken`): it must verify as every service verifies
 * one, with `aud` `platform`, the operator address as `iss` and no
 * `tenantId`, name no `act`, and its `sub` must be the service that
 * `platform.demos.service` still names. What it may do is decided by
 * SpiceDB. Neither the JWT of an operator nor one for a tenant passes.
 *
 * @param context - The request context, whose origin the JWT is verified against and which records the caller.
 * @param token - The presented JWT.
 * @returns The service account of the service, or `undefined` when the JWT does not authenticate.
 */
export async function authenticateDemoServiceJwt(
  context: IRequestContext,
  token: string,
): Promise<IInstallationServicePrincipal | undefined> {
  const issuer = operatorIssuerOf();
  if (issuer === undefined) return undefined;
  const claims = await verifyServiceJwt(context, {
    token,
    audience: PLATFORM_SLUG,
    tenantId: undefined,
    issuer,
    origin: context.url.origin,
  });
  if (claims === undefined || claims.act !== undefined || !isDemoService(claims.sub)) return undefined;
  context.identifyCaller(claims);
  return {
    type: "service_account",
    id: claims.sub,
    credential: { type: "serviceCredential", tokenId: claims.jti },
  };
}
