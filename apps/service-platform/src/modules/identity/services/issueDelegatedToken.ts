import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { serviceJwtSecondsOf } from "../../../services/serviceJwtSecondsOf.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IIssueDelegatedTokenArgs } from "../interfaces/IIssueDelegatedTokenArgs.ts";
import type { IServiceToken } from "../interfaces/IServiceToken.ts";
import { activeTenantOf } from "./activeTenantOf.ts";
import { assertDelegated } from "./assertDelegated.ts";
import { assertReceiver } from "./assertReceiver.ts";
import { authenticateService } from "./authenticateService.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";
import { verifyGrantAssertion } from "./verifyGrantAssertion.ts";

/**
 * The token endpoint's jwt-bearer grant (RFC 7523, policy § 9.7 (2)): a
 * service of the installation that works for a user outside a request
 * authenticates as its own service account with `private_key_jwt` (`401`
 * `invalid_client` otherwise; a service that authenticated with its secret
 * is `unauthorized_client`, policy § 9.2 (4)) and presents an assertion it
 * signed for the user (`verifyGrantAssertion`). The tenant must be active
 * and the receiver one the service may reach (`assertReceiver`,
 * `invalid_target`), and SpiceDB must hold the user's delegation to the
 * service for that receiver (`assertDelegated`); every other refusal is
 * `invalid_grant`. The JWT has the user as `sub`, the calling service in
 * `act` and as `client_id`, the receiver as `aud`, and is valid 60 seconds
 * (`serviceJwtSecondsOf`).
 *
 * @param context - The request.
 * @param input - The form body.
 * @returns The JWT, or why it is refused.
 */
export async function issueDelegatedToken(
  context: IRequestContext,
  input: IIssueDelegatedTokenArgs,
): Promise<IResult<IServiceToken, IRequestError>> {
  const { body } = input;
  const service = await authenticateService(context, { body });
  if (!service.isOk) return service;
  const presented = readClientAuthentication(context, body);
  if (!presented.isOk) return presented;
  if (presented.value?.method !== "private_key_jwt") {
    return err(oauthError("unauthorized_client", "The jwt-bearer grant needs private_key_jwt."));
  }
  const { slug, config } = service.value;
  const { assertion, audience } = body;
  const subject = await verifyGrantAssertion(context, { assertion, service: slug, jwks: config.jwks });
  if (!subject.isOk) return subject;
  const { userId, tenantId } = subject.value;
  const tenant = await activeTenantOf(tenantId);
  if (!tenant.isOk) return tenant;
  const call = { service: service.value, tenantId, audience, canBeDisabled: false };
  const receiver = await assertReceiver(context, call);
  if (!receiver.isOk) return receiver;
  const asked = { tenantId, userId, service: slug, receiver: audience };
  const delegated = await assertDelegated(context, asked);
  if (!delegated.isOk) return delegated;
  const lifetimeSeconds = serviceJwtSecondsOf(tenant.value);
  const jwt = await signServiceJwt({
    lifetimeSeconds,
    issuer: tenantIssuerOf(tenant.value),
    audience,
    subject: userId,
    tenantId,
    clientId: slug,
    actor: slug,
  });
  if (!jwt.isOk) return jwt;
  return ok({ access_token: jwt.value.token, token_type: "Bearer", expires_in: lifetimeSeconds });
}
