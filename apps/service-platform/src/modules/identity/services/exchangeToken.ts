import { attemptSync, err, type IResult, isUuid, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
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
 * and as `client_id`, and is valid 60 seconds. The host's tenant, when
 * there is one, must be the token's.
 *
 * @param context - The request.
 * @param input - The form body.
 * @returns The JWT, or why it is refused.
 */
export async function exchangeToken(
  context: RequestContext,
  input: ExchangeTokenInput,
): Promise<IResult<ServiceToken, RequestError>> {
  const { body } = input;
  const service = await authenticateService(context, { body });
  if (!service.isOk) return service;
  const tenantId = unverifiedTenantOf(body.subject_token);
  if (tenantId === undefined) return err(invalidSubjectTokenError());
  if (context.tenant !== undefined && context.tenant.id !== tenantId) return err(invalidSubjectTokenError());
  const tenant = await activeTenantOf(context, tenantId);
  if (!tenant.isOk) return err(invalidSubjectTokenError());
  const issuer = tenantIssuerOf(context, tenant.value);
  const claims = await verifyServiceJwt(context, {
    token: body.subject_token,
    audience: service.value.slug,
    tenantId,
    issuer,
    origin: context.url.origin,
  });
  if (claims === undefined) return err(invalidSubjectTokenError());
  const call = { service: service.value, tenantId, audience: body.audience, mayBeDisabled: false };
  const receiver = await assertReceiver(context, call);
  if (!receiver.isOk) return receiver;
  const jwt = await signServiceJwt(context, {
    issuer,
    audience: body.audience,
    subject: claims.sub,
    tenantId,
    clientId: service.value.slug,
    actor: service.value.slug,
  });
  if (!jwt.isOk) return jwt;
  return ok({
    access_token: jwt.value.token,
    issued_token_type: "urn:ietf:params:oauth:token-type:access_token",
    token_type: "Bearer",
    expires_in: SERVICE_JWT_SECONDS,
  });
}

/** `tenantId` as the token claims it, only to choose what to verify it against. */
function unverifiedTenantOf(token: string): string | undefined {
  const decoded = attemptSync(() => decodeJwt(token));
  if (!decoded.isOk) return undefined;
  const { tenantId } = decoded.value;
  return typeof tenantId === "string" && isUuid(tenantId) ? tenantId : undefined;
}
