import { createUuidV7 } from "@fundusstack/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { AuthorizationRequest } from "../interfaces/AuthorizationRequest.ts";
import type { AuthorizeOutcome } from "../interfaces/AuthorizeOutcome.ts";
import type { GrantDraft } from "../interfaces/GrantDraft.ts";
import { amrOf } from "./amrOf.ts";
import { claimsOfScope } from "./claimsOfScope.ts";
import { redirectUriMatches } from "./redirectUriMatches.ts";
import { findApplication } from "../repositories/findApplication.ts";
import { insertPendingAuthorization } from "../repositories/insertPendingAuthorization.ts";
import { listConsentRows } from "../repositories/listConsentRows.ts";
import { authorizationRedirectOf } from "./authorizationRedirectOf.ts";
import { authorizePageError } from "./authorizePageError.ts";
import { consentsCover } from "./consentsCover.ts";
import { issueAuthorizationCode } from "./issueAuthorizationCode.ts";
import { mayUseProduct } from "./mayUseProduct.ts";
import { mustSignIn } from "./mustSignIn.ts";
import { productOfResource } from "./productOfResource.ts";
import { readBrowserSession } from "./readBrowserSession.ts";
import { screenUrlOf } from "./screenUrlOf.ts";
import { signInScreenOf } from "./signInScreenOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The authorization endpoint (code flow with S256 PKCE): checks the
 * application and its `redirect_uri` (the `400` page otherwise), then
 * scope, `resource` and `nonce` (redirected errors), the browser session
 * (sign-in screen, or `login_required` with `prompt=none`), the product
 * being enabled and `<slug>.use` (`access_denied`), and the remembered
 * consents. Returns where the browser goes: the application with a code,
 * the consent screen with a new pending authorization, or an error.
 */
export async function authorize(context: RequestContext, request: AuthorizationRequest): Promise<string> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const application = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findApplication(transaction, { applicationId: request.client_id }),
  });
  if (
    application?.status !== "active" ||
    !redirectUriMatches(application.redirectUris, request.redirect_uri)
  ) {
    throw authorizePageError("The application is unknown or blocked, or the redirect_uri is not registered.");
  }
  const back = (parameters: Readonly<Record<string, string>>): string =>
    authorizationRedirectOf(context, { redirectUri: request.redirect_uri, state: request.state, parameters });
  const fail = (error: string, description: string): string =>
    back({ error, error_description: description });
  const scopes = claimsOfScope(request.scope);
  if (scopes === undefined)
    return fail("invalid_scope", "Only openid, profile, email and offline_access are supported.");
  const claims = scopes.includes("openid") ? scopes : [];
  const product = request.resource === undefined ? null : productOfResource(context, request.resource);
  if (product === undefined)
    return fail("invalid_target", "resource is not an OAuth resource of this organization.");
  if (product === null && claims.length === 0)
    return fail("invalid_scope", "Without resource, scope must contain openid.");
  if (claims.length > 0 && request.nonce === undefined)
    return fail("invalid_request", "nonce is required with openid.");
  const session = await readBrowserSession(context);
  if (session === undefined || mustSignIn(request, session)) {
    return request.prompt === "none"
      ? fail("login_required", "The user must sign in.")
      : signInScreenOf(context, request);
  }
  if (product !== null && !(await mayUseProduct(context, { principal: session.principal, product }))) {
    return fail("access_denied", "The user may not use this product.");
  }
  const draft: GrantDraft = {
    userId: session.principal.id,
    applicationId: application.id,
    sessionId: session.credential.sessionId,
    redirectUri: request.redirect_uri,
    codeChallenge: request.code_challenge,
    resource: request.resource ?? null,
    product,
    claims,
    nonce: request.nonce ?? null,
    authenticatedAt: session.credential.authenticatedAt,
    amr: amrOf(session.credential),
  };
  const outcome = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<AuthorizeOutcome> => {
      const consents = await listConsentRows(transaction, {
        userId: draft.userId,
        applicationId: draft.applicationId,
      });
      const covered = consentsCover(
        consents.map((row) => row.consent),
        { product, claims },
      );
      if (covered && request.prompt !== "consent") {
        return { kind: "code", code: await issueAuthorizationCode(context, { transaction, draft }) };
      }
      if (request.prompt === "none") return { kind: "consent_required" };
      const pending = await insertPendingAuthorization(transaction, {
        ...draft,
        id: createUuidV7(),
        state: request.state ?? null,
        expiresAt: new Date(Date.now() + context.config.durations.authorizationRequest),
      });
      return { kind: "consent", authorizationId: pending.id };
    },
  });
  if (outcome.kind === "code") return back({ code: outcome.code });
  if (outcome.kind === "consent_required") return fail("consent_required", "The user must consent first.");
  return screenUrlOf(context, {
    path: context.config.oauth.consentPath,
    parameters: { authorization: outcome.authorizationId },
  });
}
