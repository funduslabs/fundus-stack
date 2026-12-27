import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { FILLER_JWT_SECONDS } from "../../../constants/FILLER_JWT_SECONDS.ts";
import { PLATFORM_SLUG } from "../../../constants/PLATFORM_SLUG.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { findEnabledProduct } from "../../../repositories/findEnabledProduct.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { shareTenant } from "../../../repositories/shareTenant.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { isExampleAddress } from "../../../services/isExampleAddress.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IIssueDelegatedTokenArgs } from "../interfaces/IIssueDelegatedTokenArgs.ts";
import type { IServiceToken } from "../interfaces/IServiceToken.ts";
import type { IAssertMayFillArgs } from "../interfaces/IAssertMayFillArgs.ts";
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
 * The JWT is signed first and given out only after the checks, which lock the
 * row against a change, so none is issued after the phase `closing` began. The JWT is valid 15 seconds, and the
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
  const { audience } = body;
  const tenant = await findTenantById({ tenantId });
  if (tenant === undefined || !isBeingFilled(tenant)) return err(refused());
  // Signed before the checks, since reading the signing keys needs a connection of its own; only the checks release it.
  const jwt = await signServiceJwt({
    issuer: tenantIssuerOf(tenant),
    audience,
    subject: userId,
    tenantId,
    clientId: slug,
    actor: slug,
    lifetimeSeconds: FILLER_JWT_SECONDS,
  });
  if (!jwt.isOk) return jwt;
  const allowed = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => assertMayFill(transaction, { tenantId, userId, service: slug, audience }),
  });
  if (!allowed.isOk) return allowed;
  return ok({ access_token: jwt.value.token, token_type: "Bearer", expires_in: FILLER_JWT_SECONDS });
}

/** In the transaction that holds the tenant's row: checks the demo, the person, the receiver and the service, on its one connection. */
async function assertMayFill(
  transaction: ITenantTransaction,
  input: IAssertMayFillArgs,
): Promise<IResult<void, IRequestError>> {
  const { tenantId, userId, service, audience } = input;
  const tenant = await shareTenant(transaction);
  if (tenant === undefined || !isBeingFilled(tenant)) return err(refused());
  const person = await findUserById(transaction, { userId });
  if (person?.status !== "active" || !isExampleAddress(person.email)) return err(refused());
  if (!(await isReceiver(transaction, audience))) {
    return err(oauthError("invalid_target", "audience is not enabled for the tenant"));
  }
  return assertFiller({ tenantId, userId, service });
}

/** Whether the tenant is an active demo that is still being filled. */
function isBeingFilled(tenant: ITenant): boolean {
  return tenant.isDemo && tenant.phase === "filling" && tenant.status === "active";
}

/** Whether the audience is the platform or a product the demo has enabled; never the way out of the gateway. */
async function isReceiver(transaction: ITenantTransaction, audience: string): Promise<boolean> {
  if (audience === PLATFORM_SLUG) return true;
  if (findRegisteredProduct(audience) === undefined) return false;
  return (await findEnabledProduct(transaction, { product: audience })) !== undefined;
}

/** The one answer to every person and tenant the service may not act for. */
function refused(): IRequestError {
  return oauthError("invalid_grant", "The service does not fill this tenant.");
}
