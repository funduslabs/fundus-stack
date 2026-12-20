import { type IResult, ok } from "@fundusstack/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import type { IFakePrincipal } from "../interfaces/IFakePrincipal.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { hasEnabledProduct } from "./hasEnabledProduct.ts";
import { isProductClient } from "./isProductClient.ts";
import { readBody } from "./readBody.ts";
import { sendJson } from "./sendJson.ts";
import { answerServiceAccountToken } from "./answerServiceAccountToken.ts";

/** Lifetime of a JWT of the product in seconds (policy § 9.6 (2)). */
const CREDENTIAL_SECONDS = 60;

/** The tenant named in `resource`. */
const TENANT_RESOURCE = /^urn:fundus:tenant:(.+)$/u;

/** Headers of every token response. */
const NO_STORE = { "cache-control": "no-store" } as const;

/** The grant type of RFC 8693. */
const TOKEN_EXCHANGE = "urn:ietf:params:oauth:grant-type:token-exchange";

/** The token types of RFC 8693 that name a JWT of the platform. */
const SUBJECT_TOKEN_TYPES: readonly string[] = [
  "urn:ietf:params:oauth:token-type:access_token",
  "urn:ietf:params:oauth:token-type:jwt",
] as const;

/** The receiver of a JWT when the request names none: the platform. */
const PLATFORM = "platform";

/**
 * The receivers the fake platform issues JWTs for besides the product:
 * itself, and the gateway, whose way out a service calls with a JWT of
 * `aud` `gateway` (policy § 9.5 (6)).
 */
const RECEIVERS: readonly string[] = [PLATFORM, "gateway"] as const;

/** The secret provider (`SECRET_PROVIDER_AUDIENCE` of `@fundusstack/secrets`): for `client_credentials` only. */
const SECRET_PROVIDER = "secret-provider";

/**
 * `POST /api/platform/v1/auth/oauth/token` with the two grants of a service
 * (policy § 9.7), the product authenticating as its own service account
 * with `client_secret_basic` (`401` `invalid_client` otherwise):
 *
 * - `client_credentials`: the product's JWT for itself, the tenant as
 *   `resource=urn:fundus:tenant:<id>`, issued only for an organisation that
 *   has enabled the product, or one whose deletion the product has to confirm.
 * - token exchange (RFC 8693): the JWT the product received (`aud` the
 *   product, a principal the fake platform knows in its tenant) becomes a JWT
 *   of the platform that keeps `sub` and `tenantId` and names the product in
 *   `act` (`400` `invalid_grant` otherwise).
 *
 * A service account created through the API signs in with its id and a
 * secret with `client_credentials` and gets an opaque access token, which
 * the proxy accepts until its credential is revoked or the account deleted.
 *
 * `audience` may only be `platform`, the receiver the fake platform plays,
 * `gateway`, or for `client_credentials` `secret-provider` (`400`
 * `invalid_target` otherwise), and becomes the JWT's `aud`. Errors follow
 * RFC 6749 §5.2.
 *
 * @param input - The product's token request with its form, the response to write and the fake platform's state.
 * @returns Nothing; every answer, an OAuth error included, is written to the response.
 */
export async function postToken(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const { state, response } = input;
  const form = new URLSearchParams(await readBody(input.request));
  if (answerServiceAccountToken(input, form)) return ok(undefined);
  if (!isProductClient(state, input.request.headers.authorization)) {
    sendJson(response, {
      status: 401,
      contentType: "application/json",
      headers: { ...NO_STORE, "www-authenticate": 'Basic realm="fundus"' },
      body: { error: "invalid_client", error_description: "client authentication failed" },
    });
    return ok(undefined);
  }
  const refusal = refusalOf(form);
  if (refusal !== undefined) {
    refuse(response, ...refusal);
    return ok(undefined);
  }
  const grantType = form.get("grant_type");
  const claims =
    grantType === "client_credentials"
      ? clientCredentialsClaims(state, form)
      : await exchangedClaims(state, form);
  if (typeof claims === "string") {
    refuse(
      response,
      claims,
      claims === "invalid_target"
        ? "this product is not enabled for the tenant"
        : "The subject_token is not valid for this service.",
    );
    return ok(undefined);
  }
  await answerToken(input, {
    audience: form.get("audience") ?? PLATFORM,
    claims,
    isExchange: grantType === TOKEN_EXCHANGE,
  });
  return ok(undefined);
}

/** The OAuth error and its description for a grant type or `audience` the fake platform does not offer. */
function refusalOf(form: URLSearchParams): readonly [string, string] | undefined {
  const grantType = form.get("grant_type");
  if (grantType !== "client_credentials" && grantType !== TOKEN_EXCHANGE) {
    return ["unsupported_grant_type", "only client_credentials and token exchange are offered here"];
  }
  const audience = form.get("audience") ?? PLATFORM;
  if (audience === SECRET_PROVIDER && grantType === "client_credentials") return undefined;
  if (!RECEIVERS.includes(audience)) return ["invalid_target", "the fake platform knows no such receiver"];
  return undefined;
}

/** Answers `200` with a JWT of `claims` for `audience`. */
async function answerToken(
  input: IFakeRequest,
  token: {
    readonly audience: string;
    readonly claims: Readonly<Record<string, unknown>>;
    readonly isExchange: boolean;
  },
): Promise<void> {
  const { state } = input;
  const accessToken = await state.signer.sign({
    claims: { iss: state.issuer, aud: token.audience, client_id: state.manifest.slug, ...token.claims },
    type: "at+jwt",
    lifetimeSeconds: CREDENTIAL_SECONDS,
  });
  sendJson(input.response, {
    status: 200,
    contentType: "application/json",
    headers: NO_STORE,
    body: {
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: CREDENTIAL_SECONDS,
      ...(token.isExchange ? { issued_token_type: "urn:ietf:params:oauth:token-type:access_token" } : {}),
    },
  });
}

/** `sub` and `tenantId` of the product's JWT for itself, or the OAuth error. */
function clientCredentialsClaims(
  state: IFakePlatformState,
  form: URLSearchParams,
): Readonly<Record<string, unknown>> | "invalid_target" {
  const tenantId = TENANT_RESOURCE.exec(form.get("resource") ?? "")?.[1];
  const tenant = tenantId === undefined ? undefined : state.tenants.get(tenantId);
  // A product that is not enabled still gets one while it has a deletion to confirm, as on the platform.
  if (tenant === undefined || (!hasEnabledProduct(tenant) && tenant.deletions.size === 0)) {
    return "invalid_target";
  }
  return { sub: state.manifest.slug, tenantId: tenant.id };
}

/** `sub`, `tenantId` and `act` of an exchanged JWT, or the OAuth error. */
async function exchangedClaims(
  state: IFakePlatformState,
  form: URLSearchParams,
): Promise<Readonly<Record<string, unknown>> | "invalid_grant" | "invalid_target"> {
  const principal = await exchangedPrincipalOf(state, form);
  if (principal === undefined) return "invalid_grant";
  const tenant = state.tenants.get(principal.tenantId);
  if (tenant === undefined || !hasEnabledProduct(tenant)) return "invalid_target";
  return { sub: principal.id, tenantId: principal.tenantId, act: { sub: state.manifest.slug } };
}

/** The principal of the `subject_token`, a JWT the product received, known in its `tenantId`; `undefined` otherwise. */
async function exchangedPrincipalOf(
  state: IFakePlatformState,
  form: URLSearchParams,
): Promise<IFakePrincipal | undefined> {
  const subjectToken = form.get("subject_token");
  if (subjectToken === null || !SUBJECT_TOKEN_TYPES.includes(form.get("subject_token_type") ?? "")) {
    return undefined;
  }
  const subject = await state.signer.verify(subjectToken, state.manifest.slug);
  const principal = subject?.sub === undefined ? undefined : state.principals.get(subject.sub);
  return principal === undefined || subject?.["tenantId"] !== principal.tenantId ? undefined : principal;
}

/** Answers `400` with an OAuth error. */
function refuse(response: IFakeRequest["response"], error: string, description: string): void {
  sendJson(response, {
    status: 400,
    contentType: "application/json",
    headers: NO_STORE,
    body: { error, error_description: description },
  });
}
