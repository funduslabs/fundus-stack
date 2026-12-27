import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { ROOT_PATH } from "../constants/ROOT_PATH.ts";
import { hasRootFolder } from "../repositories/hasRootFolder.ts";
import { storeSecretFolder } from "./storeSecretFolder.ts";

/**
 * Makes the root folder of a tenant when its secret store is used for the
 * first time, without an event: every tenant has one, it only was not
 * needed before. The lists of folders do it, because every other operation
 * needs the id of a folder first.
 *
 * @param context - The context of the request.
 * @param tenantId - The tenant.
 * @returns Nothing, or why it could not be made.
 */
export async function ensureRootFolder(
  context: IRequestContext,
  tenantId: string,
): Promise<IResult<void, IRequestError>> {
  const created = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      if (await hasRootFolder(transaction)) return ok(false);
      const root = { id: createUuidV7(), parentId: null, path: ROOT_PATH };
      return ok((await storeSecretFolder(transaction, root)) !== undefined);
    },
  });
  if (!created.isOk) return created;
  if (created.value) await applyQueuedRelationships(context, { tenantId });
  return ok(undefined);
}
