import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { operatorIssuerOf } from "../../../services/operatorIssuerOf.ts";
import { verifyServiceJwt } from "../../../services/verifyServiceJwt.ts";
import type { IOperatorPrincipal } from "../../../interfaces/IOperatorPrincipal.ts";
import { operatorIdOf } from "../../../services/operatorIdOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Authenticates the JWT `service-gateway` got for the session of an
 * operator (policy § 9.5 (2), § 9.6 (1)) on the operator address: it must
 * verify as every service verifies one, with `aud` `platform` (or the slug of
 * the operator service whose call is admitted), no `tenantId`
 * and the operator address as `iss`, name no `act`, and its `sub` must be an
 * operator still listed in `platform.operators`, so that removing an operator
 * ends its access at once. Returns the operator, or `undefined`.
 *
 * @param context - The request context, whose origin the JWT is verified against and which records the caller.
 * @param input - The presented JWT and, for the admission of a call to an operator service, its slug as `audience`.
 * @returns The operator principal, or `undefined` when the JWT does not authenticate.
 */
export async function authenticateOperatorJwt(
  context: IRequestContext,
  input: { readonly token: string; readonly audience?: string },
): Promise<IOperatorPrincipal | undefined> {
  const issuer = operatorIssuerOf();
  if (issuer === undefined) return undefined;
  const claims = await verifyServiceJwt(context, {
    token: input.token,
    audience: input.audience ?? "platform",
    tenantId: undefined,
    issuer,
    origin: context.url.origin,
  });
  if (claims === undefined || claims.act !== undefined) return undefined;
  const email = usePlatformConfig().operators.find((address) => operatorIdOf(address) === claims.sub);
  if (email === undefined) return undefined;
  context.identifyCaller(claims);
  return {
    type: "operator",
    id: claims.sub,
    email,
    credential: { type: "exchangedJwt", tokenId: claims.jti },
  };
}
