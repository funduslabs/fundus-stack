import { toHttpError } from "@fundusstack/server";
import { createClientKeysResolver } from "../../../services/createClientKeysResolver.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { readClientAuthentication } from "../services/readClientAuthentication.ts";
import { secretMatches } from "../services/secretMatches.ts";
import { verifyClientAssertion } from "../services/verifyClientAssertion.ts";
import type { Application } from "../interfaces/Application.ts";
import type { AssertionAuthenticationInput } from "../interfaces/AssertionAuthenticationInput.ts";
import type { ClientRequest } from "../interfaces/ClientRequest.ts";
import { findApplication } from "../repositories/findApplication.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Authenticates an application of the host's tenant at the token or
 * revocation endpoint with the method it registered and no other: a public
 * client sends `client_id`, a confidential one its secret with HTTP Basic
 * or a signed assertion. Applications live in tenants, so the operator
 * address knows none.
 *
 * @param context - The request.
 * @param input - The form body and the called endpoint.
 * @returns The application. Fails with `invalid_client`.
 */
export async function authenticateClient(
  context: RequestContext,
  input: ClientRequest,
): Promise<Application> {
  const tenant = context.tenant;
  const presented = readClientAuthentication(context, input.body);
  const application =
    tenant === undefined || presented === undefined
      ? undefined
      : await withTenantTransaction(context, {
          tenantId: tenant.id,
          work: (transaction) => findApplication(transaction, { applicationId: presented.clientId }),
        });
  if (application === undefined || presented?.method !== application.tokenEndpointAuthMethod) throw refused();
  if (presented.method === "client_secret_basic") {
    const expected = application.clientSecretHash;
    if (expected === null || !secretMatches({ presented: hashToken(presented.secret), expected }))
      throw refused();
  }
  if (presented.method === "private_key_jwt") {
    await verifyAssertion(context, { application, assertion: presented.assertion, endpoint: input.endpoint });
  }
  return application;
}

/** Verifies the assertion against the application's registered keys. */
async function verifyAssertion(context: RequestContext, input: AssertionAuthenticationInput): Promise<void> {
  const tenant = orThrowHttpError(requestTenantOf(context));
  const issuer = tenantIssuerOf(context, tenant);
  const endpoints = input.endpoint === "revoke" ? ["token", "revoke"] : ["token"];
  await verifyClientAssertion(context, {
    assertion: input.assertion,
    clientId: input.application.id,
    tenantId: tenant.id,
    keys: createClientKeysResolver(context, input.application),
    audiences: [issuer, ...endpoints.map((name) => `${issuer}api/platform/v1/auth/oauth/${name}`)],
  });
}

/** The one answer to every failed client authentication. */
function refused(): Error {
  return toHttpError(oauthError("invalid_client", "Client authentication failed."));
}
