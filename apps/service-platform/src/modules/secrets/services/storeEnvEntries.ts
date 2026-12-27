import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISecretImport } from "../interfaces/ISecretImport.ts";
import type { IStoreEnvEntriesArgs } from "../interfaces/IStoreEnvEntriesArgs.ts";
import { lockSecretsByNames } from "../repositories/lockSecretsByNames.ts";
import { assertEntryAllowed } from "./assertEntryAllowed.ts";
import { storeEnvEntry } from "./storeEnvEntry.ts";

/**
 * Stores the entries of a `.env` file in one transaction: the first that
 * cannot be stored undoes them all.
 *
 * @param context - The context of the request.
 * @param transaction - The transaction of the import.
 * @param input - The folder, the keys, the entries and whether existing secrets are replaced.
 * @returns What became of each name, or why nothing was imported.
 */
export async function storeEnvEntries(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IStoreEnvEntriesArgs,
): Promise<IResult<ISecretImport["names"], IRequestError>> {
  const { folder, keys, entries, shouldReplace } = input;
  const names = entries.map(({ name }) => name).toSorted();
  const existing = await lockSecretsByNames(transaction, folder.id, names);
  const created = names.filter((name) => !existing.has(name));
  const allowed = await assertEntryAllowed(transaction, { folderId: folder.id }, created.length);
  if (!allowed.isOk) return allowed;
  for (const entry of entries) {
    const known = existing.get(entry.name);
    if (known !== undefined && !shouldReplace) continue;
    const stored = await storeEnvEntry(context, transaction, { folder, keys, entry, existing: known });
    if (!stored.isOk) return stored;
  }
  const kept = names.filter((name) => existing.has(name));
  return ok({ created, replaced: shouldReplace ? kept : [], skipped: shouldReplace ? [] : kept });
}
