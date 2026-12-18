import { toHttpError } from "@fundusstack/server";
import { createClientKeysResolver } from "../../../services/createClientKeysResolver.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import { serviceAccountStatusOf } from "../../../services/serviceAccountStatusOf.ts";
import type { PresentedClient } from "../interfaces/PresentedClient.ts";
import type { ServiceAccountClientInput } from "../interfaces/ServiceAccountClientInput.ts";
import type { ServiceAccountCredential } from "../interfaces/ServiceAccountCredential.ts";
import { findOpenCredentials } from "../repositories/findOpenCredentials.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";
import { secretMatches } from "./secretMatches.ts";
import { verifyClientAssertion } from "./verifyClientAssertion.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Authenticates a service account of the host's tenant at the token
 * endpoint (policy § 9.2 (4)): its id is the `client_id`, and it proves
 * itself with one of its open client secrets (`client_secret_basic`) or a
 * signed assertion that one of its open public keys verifies
 * (`private_key_jwt`). A suspended, expired or unknown account, a revoked
 * credential and any other method fail the same way.
 *
 * @param context - The request.
 * @param input - The form body and the account it names.
 * @returns The credential that authenticated. Fails with `invalid_client`.
 */
export async function authenticateServiceAccountClient(
  context: RequestContext,
  input: ServiceAccountClientInput,
): Promise<ServiceAccountCredential> {
  const { account } = input;
  const presented = readClientAuthentication(context, input.body);
  if (presented === undefined || serviceAccountStatusOf(account, new Date()) !== "active") throw refused();
  const credentials = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: (transaction) => findOpenCredentials(transaction, { serviceAccountId: account.id }),
  });
  const credential = await matchingCredentialOf(context, { presented, account, credentials });
  if (credential === undefined) throw refused();
  return credential;
}

/** The credential the presented secret or assertion belongs to. */
async function matchingCredentialOf(
  context: RequestContext,
  input: {
    readonly presented: PresentedClient;
    readonly account: ServiceAccountClientInput["account"];
    readonly credentials: readonly ServiceAccountCredential[];
  },
): Promise<ServiceAccountCredential | undefined> {
  const { presented, account, credentials } = input;
  if (presented.method === "client_secret_basic") {
    const hash = hashToken(presented.secret);
    return credentials.find(
      (credential) =>
        credential.kind === "secret" &&
        credential.secretHash !== null &&
        secretMatches({ presented: hash, expected: credential.secretHash }),
    );
  }
  if (presented.method !== "private_key_jwt") return undefined;
  const tenant = orThrowHttpError(requestTenantOf(context));
  const issuer = tenantIssuerOf(context, tenant);
  for (const credential of credentials) {
    if (credential.kind !== "key" || credential.publicKey === null) continue;
    try {
      await verifyClientAssertion(context, {
        assertion: presented.assertion,
        clientId: account.id,
        tenantId: tenant.id,
        keys: createClientKeysResolver(context, {
          jwks: { keys: [credential.publicKey] },
          jwksUri: null,
        }),
        audiences: [issuer, `${issuer}api/platform/v1/auth/oauth/token`],
      });
      return credential;
    } catch {
      // The assertion is not signed by this key: try the next one.
    }
  }
  return undefined;
}

/** The one answer to every failed client authentication. */
function refused(): Error {
  return toHttpError(oauthError("invalid_client", "Client authentication failed."));
}
