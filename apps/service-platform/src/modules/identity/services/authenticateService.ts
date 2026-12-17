import { createClientKeysResolver } from "../../../shared/clientKeys/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { isInternalHost } from "../../../shared/isInternalHost.ts";
import { findRegisteredProduct, type RegisteredProduct } from "../../../shared/products/index.ts";
import { tenantIssuerOf } from "../../../shared/tenantIssuerOf.ts";
import type { ServiceAuthenticationInput } from "../interfaces/ServiceAuthenticationInput.ts";
import { oauthError } from "./oauthError.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";
import { secretMatches } from "./secretMatches.ts";
import { verifyClientAssertion } from "./verifyClientAssertion.ts";

/** The tenant part of the replay record of assertions: a service belongs to the installation, not to a tenant. */
const INSTALLATION = "installation";

/**
 * Authenticates a service of the installation as its own service account
 * (policy § 9.7 (4)): its slug is the `client_id`, and it proves itself
 * with the secret configured for it (`client_secret_basic`) or a signed
 * assertion that the keys configured for it verify (`private_key_jwt`).
 * Nothing else is accepted, so an application of a tenant, a customer
 * service and an unknown client fail the same way.
 *
 * @param context - The request.
 * @param input - The form body.
 * @returns The service. Fails with `invalid_client`.
 */
export async function authenticateService(
  context: RequestContext,
  input: ServiceAuthenticationInput,
): Promise<RegisteredProduct> {
  const presented = readClientAuthentication(context, input.body);
  const service = presented === undefined ? undefined : findRegisteredProduct(context, presented.clientId);
  if (presented === undefined || service === undefined) throw refused();
  if (presented.method === "client_secret_basic") {
    const expected = service.config.secret;
    if (expected === undefined || !secretMatches({ presented: presented.secret, expected })) throw refused();
    return service;
  }
  const jwks = service.config.jwks;
  if (presented.method !== "private_key_jwt" || jwks === undefined) throw refused();
  const issuer =
    context.tenant === undefined ? addressIssuerOf(context) : tenantIssuerOf(context, context.tenant);
  await verifyClientAssertion(context, {
    assertion: presented.assertion,
    clientId: service.slug,
    tenantId: INSTALLATION,
    keys: createClientKeysResolver(context, { jwks, jwksUri: null }),
    audiences: [issuer, `${issuer}api/platform/v1/auth/oauth/token`],
  });
  return service;
}

/** The one answer to every failed client authentication. */
function refused(): Error {
  return oauthError("invalid_client", "Client authentication failed.");
}

/**
 * The issuer at an address without a tenant: the operator address with the
 * scheme of the public addresses (`publicScheme`), as a tenant's issuer, or
 * the internal address as the services call it, which is HTTPS end to end.
 */
function addressIssuerOf(context: RequestContext): string {
  if (isInternalHost(context.config, context.url.host)) return `${context.url.origin}/`;
  return `${context.config.publicScheme}://${context.url.host}/`;
}
