import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IReadPermittedFolderArgs } from "../interfaces/IReadPermittedFolderArgs.ts";
import type { ISourceFolder } from "../interfaces/ISourceFolder.ts";
import { findSourceFolders } from "../repositories/findSourceFolders.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";

/**
 * Reads a folder that a source backs, with the source, and checks the
 * caller's permission on it.
 *
 * @param context - The context of the request.
 * @param input - The id of the folder and the permission.
 * @returns The folder, `404`, `403`, or `409` for a folder of the internal store.
 */
export async function readPermittedSourceFolder(
  context: IRequestContext,
  input: IReadPermittedFolderArgs,
): Promise<IResult<ISourceFolder, IRequestError>> {
  const folder = await readPermittedFolder(context, input);
  if (!folder.isOk) return folder;
  const { tenantId, path } = folder.value;
  const [found] = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findSourceFolders(transaction, [path]),
  });
  if (found !== undefined) return ok(found);
  return err({ code: "conflict", detail: "This folder is not backed by a secret source." });
}
