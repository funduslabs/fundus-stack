import { toHttpError } from "@fundusstack/server";
import { FundusError } from "@fundusstack/core";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DecideAuthorizationInput } from "../interfaces/DecideAuthorizationInput.ts";
import type { DecidedAuthorization } from "../interfaces/DecidedAuthorization.ts";
import type { Decision } from "../interfaces/Decision.ts";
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
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Records the user's decision on a pending authorization of their own
 * session. Denying redirects with `access_denied`. Approving, while the
 * application is active (`unauthorized_client` otherwise) and, with a
 * product, the user may still use it (`access_denied` otherwise),
 * remembers the consents, emits `platform.authorized_application.created` or
 * `.updated`, and redirects with a new code. A decided authorization is
 * `409`; another session's, expired or unknown `404`.
 */
export async function decideAuthorization(
  context: RequestContext,
  input: DecideAuthorizationInput,
): Promise<DecidedAuthorization> {
  const session = sessionOfPrincipal(context);
  const view = await readAuthorization(context, { authorizationId: input.authorizationId });
  const product = view.authorization.product;
  const usable =
    product === null || (await mayUseProduct(context, { principal: session.principal, product }));
  const decision = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: async (transaction): Promise<Decision> => {
      const authorization = await lockSessionAuthorization(transaction, {
        authorizationId: input.authorizationId,
        sessionId: session.credential.sessionId,
      });
      if (authorization === undefined) return { kind: "not_found" };
      if (authorization.status !== "pending") return { kind: "conflict" };
      const application = await findApplication(transaction, { applicationId: authorization.applicationId });
      if (application === undefined) return { kind: "not_found" };
      const back = (parameters: Readonly<Record<string, string>>): string =>
        authorizationRedirectOf(context, {
          redirectUri: authorization.redirectUri,
          state: authorization.state,
          parameters,
        });
      const refusal = !input.approved
        ? { error: "access_denied", error_description: "The user denied the authorization." }
        : application.status !== "active"
          ? { error: "unauthorized_client", error_description: "The application is blocked." }
          : !usable
            ? { error: "access_denied", error_description: "The user may not use this product." }
            : undefined;
      if (refusal !== undefined) {
        const denied = await setAuthorizationStatus(transaction, { id: authorization.id, status: "denied" });
        return { kind: "done", authorization: denied, application, redirectUri: back(refusal) };
      }
      const subject = { userId: authorization.userId, applicationId: authorization.applicationId };
      const before = (await listConsentRows(transaction, subject)).map((row) => row.consent);
      const at = new Date();
      if (authorization.product !== null) {
        await upsertConsent(transaction, { ...subject, product: authorization.product, claims: [], at });
      }
      if (authorization.claims.length > 0) {
        await upsertConsent(transaction, { ...subject, product: null, claims: authorization.claims, at });
      }
      const after = (await listConsentRows(transaction, subject)).map((row) => row.consent);
      const type = consentEventOf({ before, after });
      if (type !== undefined) {
        await emitEvent(transaction, {
          type,
          actor: principalActorOf(context),
          data: {
            ...subject,
            products: after.flatMap((consent) => (consent.product === null ? [] : [consent.product])),
            claims: after.find((consent) => consent.product === null)?.claims ?? [],
          },
        });
      }
      const code = await issueAuthorizationCode(context, {
        transaction,
        draft: authorization,
      });
      const approved = await setAuthorizationStatus(transaction, {
        id: authorization.id,
        status: "approved",
      });
      return { kind: "done", authorization: approved, application, redirectUri: back({ code }) };
    },
  });
  if (decision.kind === "not_found") throw toHttpError(notFoundError("The authorization"));
  if (decision.kind === "conflict") {
    throw new FundusError("conflict", "The authorization was decided already.", { status: 409 });
  }
  return decision;
}
