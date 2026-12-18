import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { createClientKeysResolver } from "../../../services/createClientKeysResolver.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import { invalidClientError } from "./invalidClientError.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";
import { secretMatches } from "./secretMatches.ts";
import { verifyClientAssertion } from "./verifyClientAssertion.ts";
import type { Application } from "../interfaces/Application.ts";
import type { AssertionAuthenticationInput } from "../interfaces/AssertionAuthenticationInput.ts";
import type { ClientRequest } from "../interfaces/ClientRequest.ts";
import { findApplication } from "../repositories/findApplication.ts";

/**
 * Authenticates an application of the host's tenant at the token or
 * revocation endpoint with the method it registered and no other: a public
 * client sends `client_id`, a confidential one its secret with HTTP Basic
 * or a signed assertion. Applications live in tenants, so the operator
 * address knows none.
 *
 * @param context - The request.
 * @param input - The form body and the called endpoint.
 * @returns The application, or `invalid_client`.
 */
export async function authenticateClient(
  context: RequestContext,
  input: ClientRequest,
): Promise<IResult<Application, RequestError>> {
  const tenant = context.tenant;
  const presented = readClientAuthentication(context, input.body);
  if (!presented.isOk) return presented;
  const clientId = presented.value?.clientId;
  const application =
    tenant === undefined || clientId === undefined
      ? undefined
      : await withTenantTransaction(context, {
          tenantId: tenant.id,
          work: (transaction) => findApplication(transaction, { applicationId: clientId }),
        });
  const client = presented.value;
  if (application === undefined || client?.method !== application.tokenEndpointAuthMethod) {
    return err(invalidClientError());
  }
  if (client.method === "client_secret_basic") {
    const expected = application.clientSecretHash;
    if (expected === null || !secretMatches({ presented: hashToken(client.secret), expected }))
      return err(invalidClientError());
  }
  if (client.method !== "private_key_jwt") return ok(application);
  const verified = await verifyAssertion(context, {
    application,
    assertion: client.assertion,
    endpoint: input.endpoint,
  });
  return verified.isOk ? ok(application) : verified;
}

/** Verifies the assertion against the application's registered keys. */
async function verifyAssertion(
  context: RequestContext,
  input: AssertionAuthenticationInput,
): Promise<IResult<void, RequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const issuer = tenantIssuerOf(context, tenant.value);
  const endpoints = input.endpoint === "revoke" ? ["token", "revoke"] : ["token"];
  return verifyClientAssertion(context, {
    assertion: input.assertion,
    clientId: input.application.id,
    tenantId: tenant.value.id,
    keys: createClientKeysResolver(context, input.application),
    audiences: [issuer, ...endpoints.map((name) => `${issuer}api/platform/v1/auth/oauth/${name}`)],
  });
}
