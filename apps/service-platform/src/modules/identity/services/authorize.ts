import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IAuthorizeQuery } from "../interfaces/IAuthorizeQuery.ts";
import type { IGrantDraft } from "../interfaces/IGrantDraft.ts";
import { amrOf } from "./amrOf.ts";
import { consentOutcomeOf } from "./consentOutcomeOf.ts";
import { claimsOfScope } from "./claimsOfScope.ts";
import { redirectUriMatches } from "./redirectUriMatches.ts";
import { findApplication } from "../repositories/findApplication.ts";
import { authorizationRedirectOf } from "./authorizationRedirectOf.ts";
import { authorizePageError } from "./authorizePageError.ts";
import { mayUseOptionalProduct } from "./mayUseOptionalProduct.ts";
import { mustSignIn } from "./mustSignIn.ts";
import { productOfResource } from "./productOfResource.ts";
import { readBrowserSession } from "./readBrowserSession.ts";
import { screenUrlOf } from "./screenUrlOf.ts";
import { signInScreenOf } from "./signInScreenOf.ts";
import type { IBrowserSession } from "../interfaces/IBrowserSession.ts";
import type { IAuthorizeStep } from "../interfaces/IAuthorizeStep.ts";
import type { IAuthorizeTarget } from "../interfaces/IAuthorizeTarget.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The authorization endpoint (code flow with S256 PKCE): checks the
 * application and its `redirect_uri` (the `400` page otherwise), then
 * scope, `resource` and `nonce` (redirected errors), the browser session
 * (sign-in screen, or `login_required` with `prompt=none`), the product
 * being enabled and `<slug>.use` (`access_denied`), and the remembered
 * consents.
 *
 * @param context - The request.
 * @param request - The authorization request.
 * @returns Where the browser goes: the application with a code, the
 * consent screen with a new pending authorization, or an error; or the
 * `400` page.
 */
export async function authorize(
  context: IRequestContext,
  request: IAuthorizeQuery,
): Promise<IResult<string, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const issuer = tenantIssuerOf(tenant.value);
  const application = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findApplication(transaction, { applicationId: request.client_id }),
  });
  if (
    application?.status !== "active" ||
    !redirectUriMatches(application.redirectUris, request.redirect_uri)
  ) {
    return err(
      authorizePageError("The application is unknown or blocked, or the redirect_uri is not registered."),
    );
  }
  const back = (parameters: Readonly<Record<string, string>>): string =>
    authorizationRedirectOf(issuer, { redirectUri: request.redirect_uri, state: request.state, parameters });
  return authorizeTarget({ context, request, tenantId, issuer, applicationId: application.id, back });
}

/** Redirects back to the application with an OAuth error. */
function refuse(step: IAuthorizeStep, error: string, description: string): IResult<string, IRequestError> {
  return ok(step.back({ error, error_description: description }));
}

/** Checks scope, `resource` and `nonce` of the request, then goes on with the browser session. */
async function authorizeTarget(step: IAuthorizeStep): Promise<IResult<string, IRequestError>> {
  const { context, request } = step;
  const scopes = claimsOfScope(request.scope);
  if (scopes === undefined)
    return refuse(step, "invalid_scope", "Only openid, profile, email and offline_access are supported.");
  const claims = scopes.includes("openid") ? scopes : [];
  const resourceProduct = resourceProductOf(context, request);
  if (!resourceProduct.isOk) return resourceProduct;
  const product = resourceProduct.value;
  if (product === undefined)
    return refuse(step, "invalid_target", "resource is not an OAuth resource of this organization.");
  if (product === null && claims.length === 0)
    return refuse(step, "invalid_scope", "Without resource, scope must contain openid.");
  if (claims.length > 0 && request.nonce === undefined)
    return refuse(step, "invalid_request", "nonce is required with openid.");
  return authorizeSession(step, { product, claims });
}

/** The product of the request's `resource`: `null` without one, `undefined` for an unknown one. */
function resourceProductOf(
  context: IRequestContext,
  request: IAuthorizeQuery,
): IResult<string | null | undefined, IRequestError> {
  return request.resource === undefined ? ok(null) : productOfResource(context, request.resource);
}

/** Checks the browser session and the user's access to the product, then goes on with the consents. */
async function authorizeSession(
  step: IAuthorizeStep,
  target: IAuthorizeTarget,
): Promise<IResult<string, IRequestError>> {
  const { context, request } = step;
  const session = await readBrowserSession(context);
  if (!session.isOk) return session;
  if (session.value === undefined || mustSignIn(request, session.value)) {
    return request.prompt === "none"
      ? refuse(step, "login_required", "The user must sign in.")
      : ok(signInScreenOf(context, request, step.issuer));
  }
  const mayUse = await mayUseOptionalProduct(context, {
    principal: session.value.principal,
    product: target.product,
  });
  if (!mayUse.isOk) return mayUse;
  if (!mayUse.value) return refuse(step, "access_denied", "The user may not use this product.");
  const draft = draftOf({ request, session: session.value, applicationId: step.applicationId, ...target });
  return authorizeConsent(step, draft);
}

/** Redirects with a code, to the consent screen, or with `consent_required`. */
async function authorizeConsent(
  step: IAuthorizeStep,
  draft: IGrantDraft,
): Promise<IResult<string, IRequestError>> {
  const { context, request, tenantId, issuer } = step;
  const outcome = await consentOutcomeOf(context, { tenantId, draft, request });
  if (!outcome.isOk) return outcome;
  if (outcome.value.kind === "code") return ok(step.back({ code: outcome.value.code }));
  if (outcome.value.kind === "consent_required")
    return refuse(step, "consent_required", "The user must consent first.");
  return ok(
    screenUrlOf(issuer, {
      path: usePlatformConfig().oauth.consentPath,
      parameters: { authorization: outcome.value.authorizationId },
    }),
  );
}

/** The grant an authorization request asks for. */
function draftOf(input: {
  readonly request: IAuthorizeQuery;
  readonly session: IBrowserSession;
  readonly applicationId: string;
  readonly product: string | null;
  readonly claims: readonly string[];
}): IGrantDraft {
  const { request, session } = input;
  return {
    userId: session.principal.id,
    applicationId: input.applicationId,
    sessionId: session.credential.sessionId,
    redirectUri: request.redirect_uri,
    codeChallenge: request.code_challenge,
    resource: request.resource ?? null,
    product: input.product,
    claims: input.claims,
    nonce: request.nonce ?? null,
    authenticatedAt: session.credential.authenticatedAt,
    amr: amrOf(session.credential),
  };
}
