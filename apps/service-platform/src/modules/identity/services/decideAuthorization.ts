import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IApplication } from "../interfaces/IApplication.ts";
import type { IDecideAuthorizationArgs } from "../interfaces/IDecideAuthorizationArgs.ts";
import type { IDecidedAuthorization } from "../interfaces/IDecidedAuthorization.ts";
import type { IPendingAuthorization } from "../interfaces/IPendingAuthorization.ts";
import { findApplication } from "../repositories/findApplication.ts";
import { listConsentRows } from "../repositories/listConsentRows.ts";
import { lockSessionAuthorization } from "../repositories/lockSessionAuthorization.ts";
import { setAuthorizationStatus } from "../repositories/setAuthorizationStatus.ts";
import { upsertConsent } from "../repositories/upsertConsent.ts";
import { authorizationRedirectOf } from "./authorizationRedirectOf.ts";
import { consentEventOf } from "./consentEventOf.ts";
import { issueAuthorizationCode } from "./issueAuthorizationCode.ts";
import { mayUseProduct } from "./mayUseProduct.ts";
import { readAuthorization } from "./readAuthorization.ts";
import { sessionOfPrincipal } from "./sessionOfPrincipal.ts";

/** What the transaction of a decision knows besides the request. */
interface IDecisionStep {
  readonly transaction: ITenantTransaction;
  readonly authorization: IPendingAuthorization;
  readonly application: IApplication;
  readonly back: (parameters: Readonly<Record<string, string>>) => string;
}

/**
 * Records the user's decision on a pending authorization of their own
 * session. Denying redirects with `access_denied`. Approving, while the
 * application is active (`unauthorized_client` otherwise) and, with a
 * product, the user may still use it (`access_denied` otherwise),
 * remembers the consents, emits `platform.authorized_application.created` or
 * `.updated`, and redirects with a new code.
 *
 * @param context - The request.
 * @param input - The authorization and the decision.
 * @returns The decided authorization; a decided one is `409`, another session's, expired or unknown `404`.
 */
export async function decideAuthorization(
  context: IRequestContext,
  input: IDecideAuthorizationArgs,
): Promise<IResult<IDecidedAuthorization, IRequestError>> {
  const session = sessionOfPrincipal(context);
  if (!session.isOk) return session;
  const view = await readAuthorization(context, { authorizationId: input.authorizationId });
  if (!view.isOk) return view;
  const product = view.value.authorization.product;
  const usable =
    product === null
      ? ok(true)
      : await mayUseProduct(context, { principal: session.value.principal, product });
  if (!usable.isOk) return usable;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const issuer = tenantIssuerOf(tenant.value);
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction): Promise<IResult<IDecidedAuthorization, IRequestError>> => {
      const authorization = await lockSessionAuthorization(transaction, {
        authorizationId: input.authorizationId,
        sessionId: session.value.credential.sessionId,
      });
      if (authorization === undefined) return err(notFoundError("The authorization"));
      if (authorization.status !== "pending") {
        return err({ code: "conflict", detail: "The authorization was decided already." });
      }
      const application = await findApplication(transaction, { applicationId: authorization.applicationId });
      if (application === undefined) return err(notFoundError("The authorization"));
      const back = (parameters: Readonly<Record<string, string>>): string =>
        authorizationRedirectOf(issuer, {
          redirectUri: authorization.redirectUri,
          state: authorization.state,
          parameters,
        });
      const step = { transaction, authorization, application, back };
      const refusal = refusalOf({ approved: input.approved, application, usable: usable.value });
      return refusal === undefined ? approve(context, step) : deny(step, refusal);
    },
  });
}

/** Why the authorization is refused, as the error parameters of the redirect; `undefined` to approve it. */
function refusalOf(input: {
  readonly approved: boolean;
  readonly application: IApplication;
  readonly usable: boolean;
}): Readonly<Record<string, string>> | undefined {
  if (!input.approved) {
    return { error: "access_denied", error_description: "The user denied the authorization." };
  }
  if (input.application.status !== "active") {
    return { error: "unauthorized_client", error_description: "The application is blocked." };
  }
  if (!input.usable)
    return { error: "access_denied", error_description: "The user may not use this product." };
  return undefined;
}

/** Marks the authorization denied and redirects with the refusal. */
async function deny(
  step: IDecisionStep,
  refusal: Readonly<Record<string, string>>,
): Promise<IResult<IDecidedAuthorization, IRequestError>> {
  const denied = await setAuthorizationStatus(step.transaction, {
    id: step.authorization.id,
    status: "denied",
  });
  if (!denied.isOk) return denied;
  return ok({ authorization: denied.value, application: step.application, redirectUri: step.back(refusal) });
}

/** Remembers the consents, issues a code and marks the authorization approved. */
async function approve(
  context: IRequestContext,
  step: IDecisionStep,
): Promise<IResult<IDecidedAuthorization, IRequestError>> {
  const { transaction, authorization } = step;
  const remembered = await rememberConsents(context, step);
  if (!remembered.isOk) return remembered;
  const code = await issueAuthorizationCode({ transaction, draft: authorization });
  if (!code.isOk) return code;
  const approved = await setAuthorizationStatus(transaction, { id: authorization.id, status: "approved" });
  if (!approved.isOk) return approved;
  return ok({
    authorization: approved.value,
    application: step.application,
    redirectUri: step.back({ code: code.value }),
  });
}

/** Records the consents of the authorization and emits the change of the authorized application. */
async function rememberConsents(
  context: IRequestContext,
  step: IDecisionStep,
): Promise<IResult<void, IRequestError>> {
  const { transaction, authorization } = step;
  const subject = { userId: authorization.userId, applicationId: authorization.applicationId };
  const before = (await listConsentRows(transaction, subject)).map((row) => row.consent);
  const at = new Date();
  const consents = [
    ...(authorization.product === null ? [] : [{ product: authorization.product, claims: [] }]),
    ...(authorization.claims.length > 0 ? [{ product: null, claims: authorization.claims }] : []),
  ];
  for (const consent of consents) {
    const upserted = await upsertConsent(transaction, { ...subject, ...consent, at });
    if (!upserted.isOk) return upserted;
  }
  const after = (await listConsentRows(transaction, subject)).map((row) => row.consent);
  const type = consentEventOf({ before, after });
  if (type === undefined) return ok(undefined);
  await emitEvent(transaction, {
    type,
    actor: principalActorOf(context),
    data: {
      ...subject,
      products: after.flatMap((consent) => (consent.product === null ? [] : [consent.product])),
      claims: after.find((consent) => consent.product === null)?.claims ?? [],
    },
  });
  return ok(undefined);
}
