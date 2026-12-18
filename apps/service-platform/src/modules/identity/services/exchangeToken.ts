import { toHttpError } from "@fundusstack/server";
import { isUuid } from "@fundusstack/core";
import { decodeJwt } from "jose";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { SERVICE_JWT_SECONDS } from "../../../constants/SERVICE_JWT_SECONDS.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import { verifyServiceJwt } from "../../../services/verifyServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { ExchangeTokenInput } from "../interfaces/ExchangeTokenInput.ts";
import type { ServiceToken } from "../interfaces/ServiceToken.ts";
import { activeTenantOf } from "./activeTenantOf.ts";
import { assertReceiver } from "./assertReceiver.ts";
import { authenticateService } from "./authenticateService.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The token endpoint's token exchange grant (RFC 8693, policy § 9.7 (1)): a
 * service of the installation authenticates as its own service account
 * (`401` `invalid_client` otherwise) and presents the JWT it received as
 * `subject_token`. That JWT must be signed by the platform, not expired,
 * issued for the tenant it names, and have the calling service as `aud`
 * (`invalid_grant` otherwise: a JWT issued to another service is useless to
 * this one). The new JWT keeps `sub` and `tenantId`, has the requested
 * receiver as `aud` (`assertReceiver`: only the platform or another enabled
 * service, `invalid_target` otherwise), names the calling service in `act`
 * and as `client_id`, and is valid 60 seconds. The host's tenant, when
 * there is one, must be the token's.
 */
export async function exchangeToken(
  context: RequestContext,
  input: ExchangeTokenInput,
): Promise<ServiceToken> {
  const { body } = input;
  const service = await authenticateService(context, { body });
  const tenantId = unverifiedTenantOf(body.subject_token);
  if (tenantId === undefined) throw refusedSubject();
  if (context.tenant !== undefined && context.tenant.id !== tenantId) throw refusedSubject();
  const tenant = await activeTenantOf(context, tenantId).catch(() => {
    throw refusedSubject();
  });
  const claims = await verifyServiceJwt(context, {
    token: body.subject_token,
    audience: service.slug,
    tenantId,
    issuer: tenantIssuerOf(context, tenant),
    origin: context.url.origin,
  });
  if (claims === undefined) throw refusedSubject();
  await assertReceiver(context, { service, tenantId, audience: body.audience, mayBeDisabled: false });
  const jwt = orThrowHttpError(
    await signServiceJwt(context, {
      issuer: tenantIssuerOf(context, tenant),
      audience: body.audience,
      subject: claims.sub,
      tenantId,
      clientId: service.slug,
      actor: service.slug,
    }),
  );
  return {
    access_token: jwt.token,
    issued_token_type: "urn:ietf:params:oauth:token-type:access_token",
    token_type: "Bearer",
    expires_in: SERVICE_JWT_SECONDS,
  };
}

/** `tenantId` as the token claims it, only to choose what to verify it against. */
function unverifiedTenantOf(token: string): string | undefined {
  try {
    const { tenantId } = decodeJwt(token);
    return typeof tenantId === "string" && isUuid(tenantId) ? tenantId : undefined;
  } catch {
    return undefined;
  }
}

/** The one answer to every `subject_token` that is not accepted. */
function refusedSubject(): Error {
  return toHttpError(oauthError("invalid_grant", "The subject_token is not valid for this service."));
}
