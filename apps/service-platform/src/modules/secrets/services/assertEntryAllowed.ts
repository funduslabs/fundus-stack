import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IFolderId } from "../interfaces/IFolderId.ts";
import { countSecretEntries } from "../repositories/countSecretEntries.ts";
import { findSecretFolderById } from "../repositories/findSecretFolderById.ts";
import { lockSecretEntries } from "../repositories/lockSecretEntries.ts";

/**
 * Whether the tenant may have more folders or secrets in this folder.
 * Holds the lock on the entries until the transaction ends, so the answer
 * stays true until they are stored.
 *
 * @param transaction - The transaction that will store them.
 * @param input - The folder the entries go into.
 * @param added - How many there will be.
 * @returns Nothing, `404` when the folder was deleted, or `409`: `secret_folder_read_only` for a folder a source backs, or `secret_limit_reached`.
 */
export async function assertEntryAllowed(
  transaction: ITenantTransaction,
  input: IFolderId,
  added = 1,
): Promise<IResult<void, IRequestError>> {
  await lockSecretEntries(transaction);
  const folder = await findSecretFolderById(transaction, input);
  if (folder === undefined) return err(notFoundError("The folder"));
  if (folder.sourceId !== null) {
    return err({
      code: "secret_folder_read_only",
      detail: "A secret source backs this folder: change its content there.",
    });
  }
  const { maxEntriesPerTenant } = usePlatformConfig().secrets;
  if ((await countSecretEntries(transaction)) + added <= maxEntriesPerTenant) return ok(undefined);
  return err({
    code: "secret_limit_reached",
    detail: `An organization can have ${maxEntriesPerTenant} folders and secrets.`,
  });
}
