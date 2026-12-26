import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { assertCredentialsPossible } from "../../../services/assertCredentialsPossible.ts";
import { loadManageableServiceAccount } from "../../../services/loadManageableServiceAccount.ts";
import type { ICreatedCredential } from "../interfaces/ICreatedCredential.ts";
import type { ICreateServiceAccountCredentialArgs } from "../interfaces/ICreateServiceAccountCredentialArgs.ts";
import { findOpenCredentials } from "../repositories/findOpenCredentials.ts";
import { insertCredential } from "../repositories/insertCredential.ts";

/** How many credentials of one service account may be open at a time: the one in use and its successor. */
const MAX_OPEN_CREDENTIALS = 2;

/** Prefix of client secrets, which makes leaked ones easy to recognise (secret scanners). */
const SECRET_PREFIX = "fcs_";

/**
 * Creates a client secret or a public key for a service account and emits
 * `platform.service_account_credential.created`. The secret is random
 * (`randomBytes`), stored only as its hash and returned this once. An
 * caller needs `platform.manage_service_accounts` (`403`); an account the
 * organization does not have is `404`; a taken name, or two open credentials already, `409`. The account is
 * locked while the credentials are counted, so concurrent calls cannot
 * exceed the limit.
 *
 * @param context - The context of the request.
 * @param input - The service account and the credential to create.
 * @returns The credential with its secret, or why it was not created.
 */
export async function createServiceAccountCredential(
  context: IRequestContext,
  input: ICreateServiceAccountCredentialArgs,
): Promise<IResult<ICreatedCredential, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const possible = assertCredentialsPossible(context);
  if (!possible.isOk) return possible;
  const { serviceAccountId } = input;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const serviceAccount = await loadManageableServiceAccount(context, { transaction, serviceAccountId });
      if (!serviceAccount.isOk) return serviceAccount;
      if (serviceAccount.value === undefined) return err(notFoundError("The service account"));
      const open = await findOpenCredentials(transaction, { serviceAccountId });
      if (open.length >= MAX_OPEN_CREDENTIALS) {
        return err({
          code: "credential_limit_reached",
          detail: "A service account has at most two credentials that are not revoked; revoke one first.",
        });
      }
      return insertNewCredential(context, transaction, input);
    },
  });
}

/**
 * Inserts the credential and emits its event; a name another open
 * credential of the account has is `409` `name_taken`.
 *
 * @param context - The context of the request.
 * @param transaction - The transaction of the tenant.
 * @param input - The service account and the credential to create.
 * @returns The credential with its secret, or the refusal.
 */
async function insertNewCredential(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ICreateServiceAccountCredentialArgs,
): Promise<IResult<ICreatedCredential, IRequestError>> {
  const { serviceAccountId } = input;
  const secret = input.kind === "secret" ? `${SECRET_PREFIX}${createOpaqueToken()}` : undefined;
  const credential = await insertCredential(transaction, {
    id: createUuidV7(),
    serviceAccountId,
    kind: input.kind,
    name: input.name,
    secretHash: secret === undefined ? null : hashToken(secret),
    publicKey: input.publicKey ?? null,
  });
  if (credential === undefined) {
    return err({
      code: "name_taken",
      detail: "Another credential of the service account that is not revoked has this name.",
      source: { pointer: "/data/attributes/name" },
    });
  }
  await emitEvent(transaction, {
    type: "platform.service_account_credential.created",
    actor: principalActorOf(context),
    data: { credentialId: credential.id, serviceAccountId, kind: credential.kind },
  });
  return ok({ credential, ...(secret === undefined ? {} : { secret }) });
}
