import { toHttpError } from "@fundusstack/server";
import { createClientKeysResolver } from "../../../services/createClientKeysResolver.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import type { RegisteredProduct } from "../../../interfaces/RegisteredProduct.ts";
import type { ServiceAuthenticationInput } from "../interfaces/ServiceAuthenticationInput.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";
import { secretMatches } from "./secretMatches.ts";
import { tokenEndpointAudiencesOf } from "./tokenEndpointAudiencesOf.ts";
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
  await verifyClientAssertion(context, {
    assertion: presented.assertion,
    clientId: service.slug,
    tenantId: INSTALLATION,
    keys: createClientKeysResolver(context, { jwks, jwksUri: null }),
    audiences: tokenEndpointAudiencesOf(context),
  });
  return service;
}

/** The one answer to every failed client authentication. */
function refused(): Error {
  return toHttpError(oauthError("invalid_client", "Client authentication failed."));
}
