import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { INewSecretFolder } from "../interfaces/INewSecretFolder.ts";
import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";
import { insertSecretFolder } from "../repositories/insertSecretFolder.ts";
import { toNewFolderRelationships } from "./toNewFolderRelationships.ts";

/**
 * Inserts a folder and queues its relationships, reserved for the caller.
 *
 * @param transaction - The transaction whose tenant gets the folder.
 * @param input - The folder.
 * @returns The folder, or `undefined` when there is one at this path already.
 */
export async function storeSecretFolder(
  transaction: ITenantTransaction,
  input: INewSecretFolder,
): Promise<ISecretFolder | undefined> {
  const folder = await insertSecretFolder(transaction, input);
  if (folder === undefined) return undefined;
  await enqueueRelationshipWrite(transaction, { updates: toNewFolderRelationships(folder) });
  await reserveQueuedRelationships(transaction);
  return folder;
}
