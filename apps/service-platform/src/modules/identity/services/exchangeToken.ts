import { attemptSync, err, type IResult, isUuid, ok } from "@fundusstack/platform-sdk/core";
import type { IPlatformJwtClaims, IRequestError } from "@fundusstack/server-sdk/http";
import { decodeJwt } from "jose";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { serviceJwtSecondsOf } from "../../../services/serviceJwtSecondsOf.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import { verifyServiceJwt } from "../../../services/verifyServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IExchangeTokenArgs } from "../interfaces/IExchangeTokenArgs.ts";
import type { IServiceToken } from "../interfaces/IServiceToken.ts";
import { activeTenantOf } from "./activeTenantOf.ts";
import { assertReceiver } from "./assertReceiver.ts";
import { authenticateService } from "./authenticateService.ts";
import { invalidSubjectTokenError } from "./invalidSubjectTokenError.ts";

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
 * and as `client_id`, and is valid 60 seconds (in a demo that is not handed
 * over yet no longer than the `subject_token`). The host's tenant, when
 * there is one, must be the token's.
 *
 * @param context - The request.
 * @param input - The form body.
 * @returns The JWT, or why it is refused.
 */
export async function exchangeToken(
  context: IRequestContext,
  input: IExchangeTokenArgs,
): Promise<IResult<IServiceToken, IRequestError>> {
  const { body } = input;
  const service = await authenticateService(context, { body });
  if (!service.isOk) return service;
  const verified = await verifySubjectToken(context, { token: body.subject_token, service: service.value });
  if (!verified.isOk) return verified;
  const { tenant, claims } = verified.value;
  const lifetimeSeconds = exchangedSecondsOf(tenant, claims);
  if (lifetimeSeconds <= 0) return err(invalidSubjectTokenError());
  const { slug } = service.value;
  const { audience } = body;
  const call = { service: service.value, tenantId: tenant.id, audience, canBeDisabled: false };
  const receiver = await assertReceiver(context, call);
  if (!receiver.isOk) return receiver;
  const jwt = await signServiceJwt({
    issuer: tenantIssuerOf(tenant),
    audience,
    subject: claims.sub,
    tenantId: tenant.id,
    clientId: slug,
    actor: slug,
    lifetimeSeconds,
  });
  if (!jwt.isOk) return jwt;
  return ok({
    access_token: jwt.value.token,
    issued_token_type: "urn:ietf:params:oauth:token-type:access_token",
    token_type: "Bearer",
    expires_in: lifetimeSeconds,
  });
}

/** The active tenant and the claims of a `subject_token` that was issued to the calling service. */
async function verifySubjectToken(
  context: IRequestContext,
  input: { readonly token: string; readonly service: IRegisteredProduct },
): Promise<IResult<{ readonly tenant: ITenant; readonly claims: IPlatformJwtClaims }, IRequestError>> {
  const { token, service } = input;
  const tenantId = unverifiedTenantOf(token);
  if (tenantId === undefined) return err(invalidSubjectTokenError());
  if (context.tenant !== undefined && context.tenant.id !== tenantId) return err(invalidSubjectTokenError());
  const tenant = await activeTenantOf(tenantId);
  if (!tenant.isOk) return err(invalidSubjectTokenError());
  const claims = await verifyServiceJwt(context, {
    token,
    audience: service.slug,
    tenantId,
    issuer: tenantIssuerOf(tenant.value),
    origin: context.url.origin,
  });
  return claims === undefined ? err(invalidSubjectTokenError()) : ok({ tenant: tenant.value, claims });
}

/**
 * How long the new JWT is valid: 60 seconds, but in a demo that is not handed
 * over yet no longer than the one it is exchanged for. So no JWT that goes
 * back to one of `issueFillerToken` outlives it.
 */
function exchangedSecondsOf(tenant: ITenant, claims: IPlatformJwtClaims): number {
  const lifetimeSeconds = serviceJwtSecondsOf(tenant);
  if (tenant.phase === "handed_over") return lifetimeSeconds;
  return Math.min(lifetimeSeconds, claims.exp - Math.floor(Date.now() / 1000));
}

/** `tenantId` as the token claims it, only to choose what to verify it against. */
function unverifiedTenantOf(token: string): string | undefined {
  const decoded = attemptSync(() => decodeJwt(token));
  if (!decoded.isOk) return undefined;
  const { tenantId } = decoded.value;
  return typeof tenantId === "string" && isUuid(tenantId) ? tenantId : undefined;
}
