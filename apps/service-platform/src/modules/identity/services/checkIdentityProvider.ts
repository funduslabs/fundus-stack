import type { IFetchProviderMetadataArgs } from "../interfaces/IFetchProviderMetadataArgs.ts";
import type { IIdentityProviderCheck } from "../interfaces/IIdentityProviderCheck.ts";
import type { IIdentityProviderCheckName } from "../interfaces/IIdentityProviderCheckName.ts";
import type { IIdentityProviderCheckReason } from "../interfaces/IIdentityProviderCheckReason.ts";
import { providerJwksSchema } from "../schemas/providerJwksSchema.ts";
import { discoveryUrlOf } from "./discoveryUrlOf.ts";
import { fetchProviderJson } from "./fetchProviderJson.ts";
import { isProviderEndpoint } from "./isProviderEndpoint.ts";
import { isProviderSigningKey } from "./isProviderSigningKey.ts";

/** Largest discovery document read, as for a sign-in. */
const MAX_DISCOVERY_BYTES = 65_536;

/** Largest key set read, as for a sign-in. */
const MAX_JWKS_BYTES = 131_072;

/** The endpoints a sign-in uses. */
const ENDPOINTS = ["authorization_endpoint", "token_endpoint", "jwks_uri"] as const;

/**
 * Tests an identity provider the way a sign-in uses it, without starting
 * one and without storing or caching anything: fetches its discovery
 * document and its key set through the way out, and checks that the
 * document names the configured issuer exactly and usable endpoints, and
 * that the key set holds a public key that can verify an ID token
 * (`isProviderSigningKey`). A check that needs a failed one fails as
 * `not_checked`.
 *
 * @param input - The tenant and the configured issuer.
 * @returns Every check, in the order of `IIdentityProviderCheckName`.
 */
export async function checkIdentityProvider(
  input: IFetchProviderMetadataArgs,
): Promise<readonly IIdentityProviderCheck[]> {
  const fetched = await fetchProviderJson({
    tenant: input.tenant,
    url: discoveryUrlOf(input.issuer),
    maxBytes: MAX_DISCOVERY_BYTES,
  });
  const document = fetched.isOk ? documentOf(fetched.value) : undefined;
  if (document === undefined) {
    const reason = fetched.isOk ? "invalid_document" : fetched.error;
    return [
      check("discovery", reason),
      check("issuer", "not_checked"),
      check("endpoints", "not_checked"),
      check("signing_keys", "not_checked"),
    ];
  }
  const endpoints = endpointsReasonOf(document);
  const jwksUri = document["jwks_uri"];
  const keys =
    typeof jwksUri === "string" && isProviderEndpoint(jwksUri)
      ? await signingKeysReasonOf({ ...input, url: jwksUri })
      : "not_checked";
  return [
    check("discovery", null),
    check("issuer", document["issuer"] === input.issuer ? null : "issuer_mismatch"),
    check("endpoints", endpoints),
    check("signing_keys", keys),
  ];
}

/** The outcome of one check: passed without a reason. */
function check(
  name: IIdentityProviderCheckName,
  reason: IIdentityProviderCheckReason | null,
): IIdentityProviderCheck {
  return { name, isPassed: reason === null, reason };
}

/** The discovery document when it is a JSON object. */
function documentOf(json: unknown): Readonly<Record<string, unknown>> | undefined {
  if (typeof json !== "object" || json === null || Array.isArray(json)) return undefined;
  return Object.fromEntries(Object.entries(json));
}

/** Why the endpoints of the discovery document cannot be used; `null` when they can. */
function endpointsReasonOf(document: Readonly<Record<string, unknown>>): IIdentityProviderCheckReason | null {
  const urls = ENDPOINTS.map((name) => document[name]);
  if (!urls.every((url) => typeof url === "string" && url !== "")) return "missing_endpoints";
  return urls.every((url) => typeof url === "string" && isProviderEndpoint(url))
    ? null
    : "unusable_endpoints";
}

/** Why the key set behind `jwks_uri` has no usable signing key; `null` when it has one. */
async function signingKeysReasonOf(
  input: IFetchProviderMetadataArgs & { readonly url: string },
): Promise<IIdentityProviderCheckReason | null> {
  const fetched = await fetchProviderJson({ tenant: input.tenant, url: input.url, maxBytes: MAX_JWKS_BYTES });
  if (!fetched.isOk) return fetched.error === "unreachable" ? "unreachable" : "invalid_key_set";
  const parsed = providerJwksSchema.safeParse(fetched.value);
  if (!parsed.success) return "invalid_key_set";
  return parsed.data.keys.some(isProviderSigningKey) ? null : "no_signing_keys";
}
