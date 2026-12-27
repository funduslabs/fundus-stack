import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertFeatureBeforeCall } from "../../../services/assertFeatureBeforeCall.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import type { IImportSecretsArgs } from "../interfaces/IImportSecretsArgs.ts";
import type { ISecretImport } from "../interfaces/ISecretImport.ts";
import { envEntriesOf } from "./envEntriesOf.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";
import { readSealingKeys } from "./readSealingKeys.ts";
import { storeEnvEntries } from "./storeEnvEntries.ts";

/**
 * Imports the secrets of a `.env` file into a folder, all or none. Needs
 * `write` on the folder. There is no export.
 *
 * @param context - The context of the request.
 * @param input - The folder, the file and whether existing secrets are replaced.
 * @returns The folder and what became of each name, or why nothing was imported.
 */
export async function importSecrets(
  context: IRequestContext,
  input: IImportSecretsArgs,
): Promise<IResult<ISecretImport, IRequestError>> {
  const folder = await readPermittedFolder(context, { ...input, permission: "write" });
  if (!folder.isOk) return folder;
  const { tenantId } = folder.value;
  const available = await assertFeatureBeforeCall(context, tenantId, "store_secrets");
  if (!available.isOk) return available;
  const entries = envEntriesOf(input.content);
  if (!entries.isOk) return entries;
  const keys = await readSealingKeys(context, tenantId);
  if (!keys.isOk) return keys;
  const names = await runFeatureTransaction(context, {
    tenantId,
    feature: "store_secrets",
    work: (transaction) =>
      storeEnvEntries(context, transaction, {
        folder: folder.value,
        keys: keys.value,
        entries: entries.value,
        shouldReplace: input.shouldReplace,
      }),
  });
  if (!names.isOk) return names;
  await applyQueuedRelationships(context, { tenantId });
  return ok({ folder: folder.value, names: names.value });
}
