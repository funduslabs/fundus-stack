import { attempt, err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { createClientKeysResolver } from "../../../services/createClientKeysResolver.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import { serviceAccountStatusOf } from "../../../services/serviceAccountStatusOf.ts";
import type { IPresentedClient } from "../interfaces/IPresentedClient.ts";
import type { IAuthenticateServiceAccountClientArgs } from "../interfaces/IAuthenticateServiceAccountClientArgs.ts";
import type { IServiceAccountCredential } from "../interfaces/IServiceAccountCredential.ts";
import { findOpenCredentials } from "../repositories/findOpenCredentials.ts";
import { invalidClientError } from "./invalidClientError.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";
import { secretMatches } from "./secretMatches.ts";
import { verifyClientAssertion } from "./verifyClientAssertion.ts";

/** What `matchingCredentialOf` compares. */
interface IMatchingCredentialOfArgs {
  readonly presented: IPresentedClient;
  readonly account: IAuthenticateServiceAccountClientArgs["account"];
  readonly credentials: readonly IServiceAccountCredential[];
}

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
 * @returns The credential that authenticated, or `invalid_client`.
 */
export async function authenticateServiceAccountClient(
  context: IRequestContext,
  input: IAuthenticateServiceAccountClientArgs,
): Promise<IResult<IServiceAccountCredential, IRequestError>> {
  const { account } = input;
  const presented = readClientAuthentication(context, input.body);
  if (!presented.isOk) return presented;
  const client = presented.value;
  if (client === undefined || serviceAccountStatusOf(account, new Date()) !== "active") {
    return err(invalidClientError());
  }
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const credentials = await withTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) => findOpenCredentials(transaction, { serviceAccountId: account.id }),
  });
  const credential = await matchingCredentialOf(context, { presented: client, account, credentials });
  return credential === undefined ? err(invalidClientError()) : ok(credential);
}

/** The credential the presented secret or assertion belongs to. */
async function matchingCredentialOf(
  context: IRequestContext,
  input: IMatchingCredentialOfArgs,
): Promise<IServiceAccountCredential | undefined> {
  const { presented, credentials } = input;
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
  for (const credential of credentials) {
    if (await signedWith(context, { ...input, assertion: presented.assertion, credential }))
      return credential;
  }
  return undefined;
}

/**
 * Whether the assertion is signed by the public key of the credential. A
 * failure of the check itself (not of the assertion) is logged and counts
 * as another key, so the next one is tried.
 */
async function signedWith(
  context: IRequestContext,
  input: IMatchingCredentialOfArgs & {
    readonly assertion: string;
    readonly credential: IServiceAccountCredential;
  },
): Promise<boolean> {
  const { credential } = input;
  const tenant = context.tenant;
  if (credential.kind !== "key" || credential.publicKey === null || tenant === undefined) return false;
  const issuer = tenantIssuerOf(tenant);
  const publicKey = credential.publicKey;
  const verified = await attempt(() =>
    verifyClientAssertion({
      assertion: input.assertion,
      clientId: input.account.id,
      tenantId: tenant.id,
      keys: createClientKeysResolver(context, { jwks: { keys: [publicKey] }, jwksUri: null }),
      audiences: [issuer, `${issuer}api/platform/v1/auth/oauth/token`],
    }),
  );
  if (!verified.isOk) {
    context.logger.warn("client assertion check failed", { error: verified.error });
    return false;
  }
  return verified.value.isOk;
}
