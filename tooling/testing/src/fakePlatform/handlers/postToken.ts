import { timingSafeEqual } from "node:crypto";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { hasEnabledProduct } from "../mappers/hasEnabledProduct.ts";
import { readBody } from "../services/readBody.ts";
import { sendJson } from "../services/sendJson.ts";

/** Lifetime of a product credential in seconds (ADR G-0012 §5.2). */
const CREDENTIAL_SECONDS = 300;

/** The tenant named in `resource`. */
const TENANT_RESOURCE = /^urn:fundus:tenant:(.+)$/u;

/** Matches `Authorization: Basic <credentials>`. */
const BASIC_PATTERN = /^Basic\s+(\S+)$/iu;

/** Headers of every token response. */
const NO_STORE = { "cache-control": "no-store" };

/**
 * `POST /api/platform/v1/auth/oauth/token` with the client credentials
 * grant only (ADR G-0012 §5.2): `client_secret_basic` with the product
 * slug and secret (`401` `invalid_client` otherwise), the tenant as
 * `resource=urn:fundus:tenant:<id>`, issued only for an organisation that
 * has enabled the product (`400` `invalid_target`).
 * Errors follow RFC 6749 §5.2.
 */
export async function postToken(input: FakeRequest): Promise<void> {
  const { state, response } = input;
  const form = new URLSearchParams(await readBody(input.request));
  const client = clientOf(input.request.headers.authorization);
  if (
    client === undefined ||
    client.id !== state.manifest.id ||
    !sameSecret(client.secret, state.clientSecret)
  ) {
    sendJson(response, {
      status: 401,
      contentType: "application/json",
      headers: { ...NO_STORE, "www-authenticate": 'Basic realm="fundus"' },
      body: { error: "invalid_client", error_description: "client authentication failed" },
    });
    return;
  }
  if (form.get("grant_type") !== "client_credentials") {
    sendJson(response, {
      status: 400,
      contentType: "application/json",
      headers: NO_STORE,
      body: { error: "unsupported_grant_type", error_description: "only client_credentials is offered here" },
    });
    return;
  }
  const tenantId = TENANT_RESOURCE.exec(form.get("resource") ?? "")?.[1];
  const tenant = tenantId === undefined ? undefined : state.tenants.get(tenantId);
  if (tenant === undefined || !hasEnabledProduct(tenant)) {
    sendJson(response, {
      status: 400,
      contentType: "application/json",
      headers: NO_STORE,
      body: { error: "invalid_target", error_description: "this product is not enabled for the tenant" },
    });
    return;
  }
  const token = await state.signer.sign({
    claims: {
      iss: state.issuer,
      aud: "platform",
      sub: `product:${state.manifest.id}`,
      principalType: "product",
      tenantId: tenant.id,
      client_id: state.manifest.id,
    },
    type: "at+jwt",
    lifetimeSeconds: CREDENTIAL_SECONDS,
  });
  sendJson(response, {
    status: 200,
    contentType: "application/json",
    headers: NO_STORE,
    body: { access_token: token, token_type: "Bearer", expires_in: CREDENTIAL_SECONDS },
  });
}

/** The client id and secret of `client_secret_basic` (RFC 6749 §2.3.1), form-decoded. */
function clientOf(header: string | undefined): { id: string; secret: string } | undefined {
  const encoded = BASIC_PATTERN.exec(header ?? "")?.[1];
  if (encoded === undefined) return undefined;
  const decoded = Buffer.from(encoded, "base64").toString("utf8");
  const separator = decoded.indexOf(":");
  if (separator === -1) return undefined;
  try {
    return {
      id: formDecode(decoded.slice(0, separator)),
      secret: formDecode(decoded.slice(separator + 1)),
    };
  } catch {
    return undefined;
  }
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
