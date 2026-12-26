import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { internalError } from "../../../services/internalError.ts";
import { nameTakenError } from "../errors/nameTakenError.ts";
import type { INewSecret } from "../interfaces/INewSecret.ts";
import type { ISecret } from "../interfaces/ISecret.ts";
import { findSecretById } from "../repositories/findSecretById.ts";
import { insertSecret } from "../repositories/insertSecret.ts";

/**
 * Inserts a secret and queues its relationships (`secrets/secret#tenant`
 * and `#folder`), reserved for the caller.
 *
 * @param transaction - The transaction whose tenant gets the secret.
 * @param input - The secret with its encrypted value.
 * @returns The secret, or `409` `name_taken`.
 */
export async function storeSecret(
  transaction: ITenantTransaction,
  input: INewSecret,
): Promise<IResult<ISecret, IRequestError>> {
  if (!(await insertSecret(transaction, input))) return err(nameTakenError("secret"));
  const resource = { type: "secrets/secret", id: input.id };
  await enqueueRelationshipWrite(transaction, {
    updates: [
      {
        operation: "touch",
        relationship: { resource, relation: "tenant", subject: { type: "tenant", id: transaction.tenantId } },
      },
      {
        operation: "touch",
        relationship: {
          resource,
          relation: "folder",
          subject: { type: "secrets/folder", id: input.folderId },
        },
      },
    ],
  });
  await reserveQueuedRelationships(transaction);
  const secret = await findSecretById(transaction, { secretId: input.id });
  return secret === undefined ? err(internalError("The new secret was not found.")) : ok(secret);
}
