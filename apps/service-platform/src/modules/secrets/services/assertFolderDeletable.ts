import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";
import { isSecretFolderEmpty } from "../repositories/isSecretFolderEmpty.ts";
import { assertUnbound } from "./assertUnbound.ts";

/**
 * Whether a folder may be deleted: not the root, and not while something is
 * in it, so no secret disappears unnoticed.
 *
 * @param transaction - The transaction that deletes it, which holds the lock on the entries.
 * @param folder - The folder.
 * @returns Nothing, or `409`: `conflict`, `secret_in_use` with the consumers, or `secret_folder_not_empty`.
 */
export async function assertFolderDeletable(
  transaction: ITenantTransaction,
  folder: ISecretFolder,
): Promise<IResult<void, IRequestError>> {
  if (folder.parentId === null) {
    return err({ code: "conflict", detail: "The root folder cannot be deleted." });
  }
  const unbound = await assertUnbound(transaction, { belowPath: folder.path });
  if (!unbound.isOk) return unbound;
  if (await isSecretFolderEmpty(transaction, { folderId: folder.id })) return ok(undefined);
  return err({
    code: "secret_folder_not_empty",
    detail: "Delete the folders and secrets in this folder first.",
  });
}
