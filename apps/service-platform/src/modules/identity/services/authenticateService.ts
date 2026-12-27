import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { createClientKeysResolver } from "../../../services/createClientKeysResolver.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";
import type { IAuthenticateServiceArgs } from "../interfaces/IAuthenticateServiceArgs.ts";
import { invalidClientError } from "./invalidClientError.ts";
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
 * @returns The service, or `invalid_client`.
 */
export async function authenticateService(
  context: IRequestContext,
  input: IAuthenticateServiceArgs,
): Promise<IResult<IRegisteredProduct, IRequestError>> {
  const read = readClientAuthentication(context, input.body);
  if (!read.isOk) return read;
  const presented = read.value;
  const service = presented === undefined ? undefined : findRegisteredProduct(presented.clientId);
  if (presented === undefined || service === undefined) return err(invalidClientError());
  if (presented.method === "client_secret_basic") {
    return isSecretOf(service, presented.secret) ? ok(service) : err(invalidClientError());
  }
  const jwks = service.config.jwks;
  if (presented.method !== "private_key_jwt" || jwks === undefined) return err(invalidClientError());
  const verified = await verifyClientAssertion({
    assertion: presented.assertion,
    clientId: service.slug,
    tenantId: INSTALLATION,
    keys: createClientKeysResolver(context, { jwks, jwksUri: null }),
    audiences: tokenEndpointAudiencesOf(context),
  });
  return verified.isOk ? ok(service) : verified;
}

/** Whether a secret is the one configured for the service; a service without one has none. */
function isSecretOf(service: IRegisteredProduct, secret: string): boolean {
  const expected = service.config.secret;
  return expected !== undefined && secretMatches({ presented: secret, expected });
}
