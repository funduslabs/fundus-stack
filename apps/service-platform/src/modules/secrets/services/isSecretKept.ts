import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IUsableSecret } from "../interfaces/IUsableSecret.ts";
import { findSecretFolderById } from "../repositories/findSecretFolderById.ts";
import { lockSecret } from "../repositories/lockSecret.ts";
import { lockSecretEntries } from "../repositories/lockSecretEntries.ts";

/**
 * Keeps a secret, or the folder its source backs, from being deleted until
 * the transaction ends, when a binding protects it.
 *
 * @param transaction - The transaction that stores the binding.
 * @param secret - The secret.
 * @returns `false` when it was deleted already.
 */
export async function isSecretKept(transaction: ITenantTransaction, secret: IUsableSecret): Promise<boolean> {
  const { secretId, folderId } = secret;
  if (secretId !== null) return (await lockSecret(transaction, { secretId })) !== undefined;
  await lockSecretEntries(transaction);
  return (await findSecretFolderById(transaction, { folderId })) !== undefined;
}
