import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { FILLER_JWT_SECONDS } from "../../../constants/FILLER_JWT_SECONDS.ts";
import { PLATFORM_SLUG } from "../../../constants/PLATFORM_SLUG.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { shareTenant } from "../../../repositories/shareTenant.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { isExampleAddress } from "../../../services/isExampleAddress.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IIssueDelegatedTokenArgs } from "../interfaces/IIssueDelegatedTokenArgs.ts";
import type { IServiceToken } from "../interfaces/IServiceToken.ts";
import type { ISignFillerTokenArgs } from "../interfaces/ISignFillerTokenArgs.ts";
import { assertFiller } from "./assertFiller.ts";
import { authenticateDemoService } from "./authenticateDemoService.ts";
import { verifyGrantAssertion } from "./verifyGrantAssertion.ts";

/**
 * The jwt-bearer grant of the service that manages the demos (policy § 9.7
 * (2)): while a demo is being filled with example data, it gets a JWT for any
 * invented person of that demo, for the platform or a product the demo has
 * enabled. It is the one exception to the delegations of
 * `issueDelegatedToken`, so two independent checks decide, each enough alone:
 * the row of the tenant, which must be an active demo in the phase
 * `filling`, and SpiceDB, which must name the service as the tenant's
 * `filler` (`assertFiller`). Every refusal is `invalid_grant` and says
 * nothing about the tenant.
 *
 * The row is locked against a change until the JWT is signed, so none is
 * issued after the phase `closing` began. The JWT is valid 15 seconds, and the
 * demo is handed over no sooner than 30 seconds after `closing` began.
 *
 * @param context - The request.
 * @param input - The form body.
 * @returns The JWT, or why it is refused.
 */
export async function issueFillerToken(
  context: IRequestContext,
  input: IIssueDelegatedTokenArgs,
): Promise<IResult<IServiceToken, IRequestError>> {
  const { body } = input;
  const service = await authenticateDemoService(context, { body });
  if (!service.isOk) return service;
  const { slug, jwks } = service.value;
  const subject = await verifyGrantAssertion(context, { assertion: body.assertion, service: slug, jwks });
  if (!subject.isOk) return subject;
  const { tenantId, userId } = subject.value;
  return runTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      signFillerToken(context, transaction, { tenantId, userId, service: slug, audience: body.audience }),
  });
}

/** In the transaction that holds the tenant's row: checks the demo, the person and the receiver, and signs. */
async function signFillerToken(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ISignFillerTokenArgs,
): Promise<IResult<IServiceToken, IRequestError>> {
  const { tenantId, userId, service, audience } = input;
  const tenant = await shareTenant(transaction);
  if (tenant === undefined || !isBeingFilled(tenant)) return err(refused());
  const person = await findUserById(transaction, { userId });
  if (person?.status !== "active" || !isExampleAddress(person.email)) return err(refused());
  if (!(await isReceiver(context, { tenantId, audience }))) {
    return err(oauthError("invalid_target", "audience is not enabled for the tenant"));
  }
  const filler = await assertFiller({ tenantId, userId, service });
  if (!filler.isOk) return filler;
  const jwt = await signServiceJwt({
    issuer: tenantIssuerOf(tenant),
    audience,
    subject: userId,
    tenantId,
    clientId: service,
    actor: service,
    lifetimeSeconds: FILLER_JWT_SECONDS,
  });
  if (!jwt.isOk) return jwt;
  return ok({ access_token: jwt.value.token, token_type: "Bearer", expires_in: FILLER_JWT_SECONDS });
}

/** Whether the tenant is an active demo that is still being filled. */
function isBeingFilled(tenant: ITenant): boolean {
  return tenant.isDemo && tenant.phase === "filling" && tenant.status === "active";
}

/** Whether the audience is the platform or a product the demo has enabled; never the way out of the gateway. */
async function isReceiver(
  context: IRequestContext,
  input: Pick<ISignFillerTokenArgs, "tenantId" | "audience">,
): Promise<boolean> {
  const { tenantId, audience } = input;
  if (audience === PLATFORM_SLUG) return true;
  if (findRegisteredProduct(audience) === undefined) return false;
  return isProductEnabled(context, { tenantId, product: audience });
}

/** The one answer to every person and tenant the service may not act for. */
function refused(): IRequestError {
  return oauthError("invalid_grant", "The service does not fill this tenant.");
}
