import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { ICreateSecretFolderGrantArgs } from "../interfaces/ICreateSecretFolderGrantArgs.ts";
import type { IListedGrant } from "../interfaces/IListedGrant.ts";
import { findSecretFolderById } from "../repositories/findSecretFolderById.ts";
import { lockSecretEntries } from "../repositories/lockSecretEntries.ts";
import { assertGrantShape } from "./assertGrantShape.ts";
import { principalExists } from "./principalExists.ts";
import { readPermittedFolder } from "./readPermittedFolder.ts";
import { storeSecretFolderGrant } from "./storeSecretFolderGrant.ts";

/**
 * Gives a principal a right on a folder and everything below. Needs
 * `manage` on the folder, which includes giving rights one does not hold:
 * the event says who gave whom what.
 *
 * @param context - The context of the request.
 * @param input - The folder, the right and the principal.
 * @returns The grant, or why it was not given.
 */
export async function createSecretFolderGrant(
  context: IRequestContext,
  input: ICreateSecretFolderGrantArgs,
): Promise<IResult<IListedGrant, IRequestError>> {
  const permitted = await readPermittedFolder(context, { ...input, permission: "manage" });
  if (!permitted.isOk) return permitted;
  const shape = assertGrantShape(input);
  if (!shape.isOk) return shape;
  const { tenantId, path: folderPath } = permitted.value;
  const grant = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<IListedGrant, IRequestError>> => {
      await lockSecretEntries(transaction);
      const folder = await findSecretFolderById(transaction, input);
      if (folder === undefined) return err(notFoundError("The folder"));
      if (!(await principalExists(context, transaction, input))) {
        return err({
          code: "grantee_unknown",
          detail: "The organization has no such user, team or service account.",
          source: { pointer: "/data/relationships/principal/data" },
        });
      }
      const stored = await storeSecretFolderGrant(context, transaction, input);
      return stored.isOk ? ok({ ...stored.value, folderPath }) : stored;
    },
  });
  if (grant.isOk) await applyQueuedRelationships(context, { tenantId });
  return grant;
}
