import { toHttpError } from "@fundusstack/server";
import { createUuidV7 } from "@fundusstack/core";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { loadManageableServiceAccount } from "../../../services/loadManageableServiceAccount.ts";
import type { CreatedCredential } from "../interfaces/CreatedCredential.ts";
import type { CreateCredentialInput } from "../interfaces/CreateCredentialInput.ts";
import type { CredentialCreation } from "../interfaces/CredentialCreation.ts";
import { findOpenCredentials } from "../repositories/findOpenCredentials.ts";
import { insertCredential } from "../repositories/insertCredential.ts";
import { credentialRefusalError } from "./credentialRefusalError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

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
 */
export async function createServiceAccountCredential(
  context: RequestContext,
  input: CreateCredentialInput,
): Promise<CreatedCredential> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const { serviceAccountId } = input;
  const creation = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<CredentialCreation> => {
      const serviceAccount = orThrowHttpError(
        await loadManageableServiceAccount(context, { transaction, serviceAccountId }),
      );
      if (serviceAccount === undefined) throw toHttpError(notFoundError("The service account"));
      const open = await findOpenCredentials(transaction, { serviceAccountId });
      if (open.length >= MAX_OPEN_CREDENTIALS) return { kind: "limit_reached" };
      const secret = input.kind === "secret" ? `${SECRET_PREFIX}${createOpaqueToken()}` : undefined;
      const credential = await insertCredential(transaction, {
        id: createUuidV7(),
        serviceAccountId,
        kind: input.kind,
        name: input.name,
        secretHash: secret === undefined ? null : hashToken(secret),
        publicKey: input.publicKey ?? null,
      });
      if (credential === undefined) return { kind: "name_taken" };
      await emitEvent(transaction, {
        type: "platform.service_account_credential.created",
        actor: principalActorOf(context),
        data: { credentialId: credential.id, serviceAccountId, kind: credential.kind },
      });
      return { kind: "created", credential, ...(secret === undefined ? {} : { secret }) };
    },
  });
  if (creation.kind !== "created") throw credentialRefusalError(creation);
  return {
    credential: creation.credential,
    ...(creation.secret === undefined ? {} : { secret: creation.secret }),
  };
}
