import { timingSafeEqual } from "node:crypto";
import { attemptSync, type IResult, ok } from "@fundusstack/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakePlatformState } from "../interfaces/IFakePlatformState.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { hasEnabledProduct } from "./hasEnabledProduct.ts";
import { readBody } from "./readBody.ts";
import { sendJson } from "./sendJson.ts";

/** Lifetime of a JWT of the product in seconds (policy § 9.6 (2)). */
const CREDENTIAL_SECONDS = 60;

/** The tenant named in `resource`. */
const TENANT_RESOURCE = /^urn:fundus:tenant:(.+)$/u;

/** Matches `Authorization: Basic <credentials>`. */
const BASIC_PATTERN = /^Basic\s+(\S+)$/iu;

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
 * `audience` may only be `platform`, the receiver the fake platform plays,
 * or `gateway` (`400` `invalid_target` otherwise), and becomes the JWT's
 * `aud`. Errors follow RFC 6749 §5.2.
 *
 * @param input - The product's token request with its form, the response to write and the fake platform's state.
 * @returns Nothing; every answer, an OAuth error included, is written to the response.
 */
export async function postToken(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const { state, response } = input;
  const form = new URLSearchParams(await readBody(input.request));
  const client = clientOf(input.request.headers.authorization);
  if (
    client === undefined ||
    client.id !== state.manifest.slug ||
    !sameSecret(client.secret, state.clientSecret)
  ) {
    sendJson(response, {
      status: 401,
      contentType: "application/json",
      headers: { ...NO_STORE, "www-authenticate": 'Basic realm="fundus"' },
      body: { error: "invalid_client", error_description: "client authentication failed" },
    });
    return ok(undefined);
  }
  const grantType = form.get("grant_type");
  if (grantType !== "client_credentials" && grantType !== TOKEN_EXCHANGE) {
    refuse(response, "unsupported_grant_type", "only client_credentials and token exchange are offered here");
    return ok(undefined);
  }
  const audience = form.get("audience") ?? PLATFORM;
  if (!RECEIVERS.includes(audience)) {
    refuse(response, "invalid_target", "the fake platform knows no other receiver than platform and gateway");
    return ok(undefined);
  }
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
  const token = await state.signer.sign({
    claims: { iss: state.issuer, aud: audience, client_id: state.manifest.slug, ...claims },
    type: "at+jwt",
    lifetimeSeconds: CREDENTIAL_SECONDS,
  });
  sendJson(response, {
    status: 200,
    contentType: "application/json",
    headers: NO_STORE,
    body: {
      access_token: token,
      token_type: "Bearer",
      expires_in: CREDENTIAL_SECONDS,
      ...(grantType === TOKEN_EXCHANGE
        ? { issued_token_type: "urn:ietf:params:oauth:token-type:access_token" }
        : {}),
    },
  });
  return ok(undefined);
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
  const subjectToken = form.get("subject_token");
  if (subjectToken === null || !SUBJECT_TOKEN_TYPES.includes(form.get("subject_token_type") ?? "")) {
    return "invalid_grant";
  }
  const subject = await state.signer.verify(subjectToken, state.manifest.slug);
  const principal = subject?.sub === undefined ? undefined : state.principals.get(subject.sub);
  if (principal === undefined || subject?.["tenantId"] !== principal.tenantId) return "invalid_grant";
  const tenant = state.tenants.get(principal.tenantId);
  if (tenant === undefined || !hasEnabledProduct(tenant)) return "invalid_target";
  return { sub: principal.id, tenantId: principal.tenantId, act: { sub: state.manifest.slug } };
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

/** The client id and secret of `client_secret_basic` (RFC 6749 §2.3.1), form-decoded. */
function clientOf(header: string | undefined): { id: string; secret: string } | undefined {
  const encoded = BASIC_PATTERN.exec(header ?? "")?.[1];
  if (encoded === undefined) return undefined;
  const decoded = Buffer.from(encoded, "base64").toString("utf8");
  const separator = decoded.indexOf(":");
  if (separator === -1) return undefined;
  const id = attemptSync(() => formDecode(decoded.slice(0, separator)));
  const secret = attemptSync(() => formDecode(decoded.slice(separator + 1)));
  return id.isOk && secret.isOk ? { id: id.value, secret: secret.value } : undefined;
}

/** Decodes `application/x-www-form-urlencoded`. */
function formDecode(value: string): string {
  return decodeURIComponent(value.replaceAll("+", " "));
}

/** Compares secrets in constant time. */
function sameSecret(given: string, expected: string): boolean {
  const left = Buffer.from(given);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
