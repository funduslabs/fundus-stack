import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IAuthorizationRequest } from "../interfaces/IAuthorizationRequest.ts";
import type { IAuthorizeOutcome } from "../interfaces/IAuthorizeOutcome.ts";
import type { IGrantDraft } from "../interfaces/IGrantDraft.ts";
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
import type { IBrowserSession } from "../interfaces/IBrowserSession.ts";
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
  request: IAuthorizationRequest,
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
  const fail = (error: string, description: string): IResult<string, IRequestError> =>
    ok(back({ error, error_description: description }));
  const scopes = claimsOfScope(request.scope);
  if (scopes === undefined)
    return fail("invalid_scope", "Only openid, profile, email and offline_access are supported.");
  const claims = scopes.includes("openid") ? scopes : [];
  const resourceProduct =
    request.resource === undefined ? ok(null) : productOfResource(context, request.resource);
  if (!resourceProduct.isOk) return resourceProduct;
  const product = resourceProduct.value;
  if (product === undefined)
    return fail("invalid_target", "resource is not an OAuth resource of this organization.");
  if (product === null && claims.length === 0)
    return fail("invalid_scope", "Without resource, scope must contain openid.");
  if (claims.length > 0 && request.nonce === undefined)
    return fail("invalid_request", "nonce is required with openid.");
  const session = await readBrowserSession(context);
  if (!session.isOk) return session;
  if (session.value === undefined || mustSignIn(request, session.value)) {
    return request.prompt === "none"
      ? fail("login_required", "The user must sign in.")
      : ok(signInScreenOf(context, request, issuer));
  }
  const mayUse =
    product === null
      ? ok(true)
      : await mayUseProduct(context, { principal: session.value.principal, product });
  if (!mayUse.isOk) return mayUse;
  if (!mayUse.value) return fail("access_denied", "The user may not use this product.");
  const draft = draftOf({ request, session: session.value, applicationId: application.id, product, claims });
  const outcome = await consentOutcomeOf(context, { tenantId, draft, request });
  if (!outcome.isOk) return outcome;
  if (outcome.value.kind === "code") return ok(back({ code: outcome.value.code }));
  if (outcome.value.kind === "consent_required")
    return fail("consent_required", "The user must consent first.");
  return ok(
    screenUrlOf(issuer, {
      path: usePlatformConfig().oauth.consentPath,
      parameters: { authorization: outcome.value.authorizationId },
    }),
  );
}

/** The grant an authorization request asks for. */
function draftOf(input: {
  readonly request: IAuthorizationRequest;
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

/**
 * Issues a code when the remembered consents cover the draft (and the
 * request does not ask for consent), else records a pending authorization
 * for the consent screen; with `prompt=none` that is `consent_required`.
 */
async function consentOutcomeOf(
  context: IRequestContext,
  input: { readonly tenantId: string; readonly draft: IGrantDraft; readonly request: IAuthorizationRequest },
): Promise<IResult<IAuthorizeOutcome, IRequestError>> {
  const { draft, request } = input;
  return runTenantTransaction(context, {
    tenantId: input.tenantId,
    work: async (transaction): Promise<IResult<IAuthorizeOutcome, IRequestError>> => {
      const consents = await listConsentRows(transaction, {
        userId: draft.userId,
        applicationId: draft.applicationId,
      });
      const covered = consentsCover(
        consents.map((row) => row.consent),
        { product: draft.product, claims: draft.claims },
      );
      if (covered && request.prompt !== "consent") {
        const code = await issueAuthorizationCode({ transaction, draft });
        return code.isOk ? ok({ kind: "code", code: code.value }) : code;
      }
      if (request.prompt === "none") return ok({ kind: "consent_required" });
      const pending = await insertPendingAuthorization(transaction, {
        ...draft,
        id: createUuidV7(),
        state: request.state ?? null,
        expiresAt: new Date(Date.now() + usePlatformConfig().durations.authorizationRequest),
      });
      return pending.isOk ? ok({ kind: "consent", authorizationId: pending.value.id }) : pending;
    },
  });
}
