import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IGrantId } from "../interfaces/IGrantId.ts";
import type { IListedGrant } from "../interfaces/IListedGrant.ts";
import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";
import { lockSecretFolderGrant } from "../repositories/lockSecretFolderGrant.ts";

/**
 * Locks a right given on this very folder.
 *
 * @param transaction - The transaction that holds the lock.
 * @param folder - The folder.
 * @param input - The ids of the folder and the grant.
 * @returns The grant, or `404`, also for one given on a folder above.
 */
export async function lockGrantOfFolder(
  transaction: ITenantTransaction,
  folder: ISecretFolder,
  input: IGrantId,
): Promise<IResult<IListedGrant, IRequestError>> {
  const grant = await lockSecretFolderGrant(transaction, input);
  if (grant === undefined) return err(notFoundError("The right on this folder"));
  return ok({ ...grant, folderPath: folder.path });
}
