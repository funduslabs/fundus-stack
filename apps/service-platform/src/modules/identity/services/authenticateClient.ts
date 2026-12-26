import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { createClientKeysResolver } from "../../../services/createClientKeysResolver.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import { invalidClientError } from "./invalidClientError.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";
import { secretMatches } from "./secretMatches.ts";
import { verifyClientAssertion } from "./verifyClientAssertion.ts";
import type { IApplication } from "../interfaces/IApplication.ts";
import type { IVerifyAssertionArgs } from "../interfaces/IVerifyAssertionArgs.ts";
import type { IClientRequest } from "../interfaces/IClientRequest.ts";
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
  context: IRequestContext,
  input: IClientRequest,
): Promise<IResult<IApplication, IRequestError>> {
  const presented = readClientAuthentication(context, input.body);
  if (!presented.isOk) return presented;
  const client = presented.value;
  const application = await findClientApplication(context, client?.clientId);
  if (application === undefined || client?.method !== application.tokenEndpointAuthMethod) {
    return err(invalidClientError());
  }
  if (client.method === "client_secret_basic" && !isSecretOf(application, client.secret)) {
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

/** The application of the host's tenant with the `client_id`; none without a tenant or a `client_id`. */
async function findClientApplication(
  context: IRequestContext,
  clientId: string | undefined,
): Promise<IApplication | undefined> {
  const tenant = context.tenant;
  if (tenant === undefined || clientId === undefined) return undefined;
  return withTenantTransaction(context, {
    tenantId: tenant.id,
    work: (transaction) => findApplication(transaction, { applicationId: clientId }),
  });
}

/** Whether a secret is the application's; an application without a secret hash has none. */
function isSecretOf(application: IApplication, secret: string): boolean {
  const expected = application.clientSecretHash;
  return expected !== null && secretMatches({ presented: hashToken(secret), expected });
}

/** Verifies the assertion against the application's registered keys. */
async function verifyAssertion(
  context: IRequestContext,
  input: IVerifyAssertionArgs,
): Promise<IResult<void, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const issuer = tenantIssuerOf(tenant.value);
  const endpoints = input.endpoint === "revoke" ? ["token", "revoke"] : ["token"];
  return verifyClientAssertion({
    assertion: input.assertion,
    clientId: input.application.id,
    tenantId: tenant.value.id,
    keys: createClientKeysResolver(context, input.application),
    audiences: [issuer, ...endpoints.map((name) => `${issuer}api/platform/v1/auth/oauth/${name}`)],
  });
}
