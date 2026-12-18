import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { operatorIssuerOf } from "../../../services/operatorIssuerOf.ts";
import { verifyServiceJwt } from "../../../services/verifyServiceJwt.ts";
import type { OperatorPrincipal } from "../../../interfaces/OperatorPrincipal.ts";
import { operatorIdOf } from "./operatorIdOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Authenticates the JWT `service-gateway` got for the session of an
 * operator (policy § 9.5 (2), § 9.6 (1)) on the operator address: it must
 * verify as every service verifies one, with `aud` `platform`, no `tenantId`
 * and the operator address as `iss`, name no `act`, and its `sub` must be an
 * operator still listed in `platform.operators`, so that removing an operator
 * ends its access at once. Returns the operator, or `undefined`.
 */
export async function authenticateOperatorJwt(
  context: RequestContext,
  input: { readonly token: string },
): Promise<OperatorPrincipal | undefined> {
  const issuer = operatorIssuerOf();
  if (issuer === undefined) return undefined;
  const claims = await verifyServiceJwt(context, {
    token: input.token,
    audience: "platform",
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
