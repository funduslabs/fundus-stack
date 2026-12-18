import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { SERVICE_JWT_SECONDS } from "../../../constants/SERVICE_JWT_SECONDS.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IssueDelegatedTokenInput } from "../interfaces/IssueDelegatedTokenInput.ts";
import type { ServiceToken } from "../interfaces/ServiceToken.ts";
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
 * `act` and as `client_id`, the receiver as `aud`, and is valid 60 seconds.
 *
 * @param context - The request.
 * @param input - The form body.
 * @returns The JWT, or why it is refused.
 */
export async function issueDelegatedToken(
  context: RequestContext,
  input: IssueDelegatedTokenInput,
): Promise<IResult<ServiceToken, RequestError>> {
  const { body } = input;
  const service = await authenticateService(context, { body });
  if (!service.isOk) return service;
  const presented = readClientAuthentication(context, body);
  if (!presented.isOk) return presented;
  if (presented.value?.method !== "private_key_jwt") {
    return err(oauthError("unauthorized_client", "The jwt-bearer grant needs private_key_jwt."));
  }
  const subject = await verifyGrantAssertion(context, { assertion: body.assertion, service: service.value });
  if (!subject.isOk) return subject;
  const { userId, tenantId } = subject.value;
  const tenant = await activeTenantOf(context, tenantId);
  if (!tenant.isOk) return tenant;
  const call = { service: service.value, tenantId, audience: body.audience, mayBeDisabled: false };
  const receiver = await assertReceiver(context, call);
  if (!receiver.isOk) return receiver;
  const delegated = await assertDelegated(context, {
    tenantId,
    userId,
    service: service.value.slug,
    receiver: body.audience,
  });
  if (!delegated.isOk) return delegated;
  const jwt = await signServiceJwt(context, {
    issuer: tenantIssuerOf(context, tenant.value),
    audience: body.audience,
    subject: userId,
    tenantId,
    clientId: service.value.slug,
    actor: service.value.slug,
  });
  if (!jwt.isOk) return jwt;
  return ok({ access_token: jwt.value.token, token_type: "Bearer", expires_in: SERVICE_JWT_SECONDS });
}
