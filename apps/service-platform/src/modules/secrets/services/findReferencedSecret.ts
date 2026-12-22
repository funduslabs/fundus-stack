import type { IDatabaseContext } from "../../../interfaces/IDatabaseContext.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ISecretPlaceName } from "../interfaces/ISecretPlaceName.ts";
import type { IUsableSecret } from "../interfaces/IUsableSecret.ts";
import { findSecretByPlace } from "../repositories/findSecretByPlace.ts";
import { findSourceFolders } from "../repositories/findSourceFolders.ts";
import { pathChainOf } from "./pathChainOf.ts";
import { sourcePlaceOf } from "./sourcePlaceOf.ts";

/**
 * Finds what a reference names: a secret of the internal store, or a place
 * below a folder that a source backs.
 *
 * @param context - The trace of the work.
 * @param tenantId - The tenant.
 * @param place - The path and name of the reference.
 * @returns The secret, or `undefined` when there is neither.
 */
export async function findReferencedSecret(
  context: IDatabaseContext,
  tenantId: string,
  place: ISecretPlaceName,
): Promise<IUsableSecret | undefined> {
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const secret = await findSecretByPlace(transaction, place);
      if (secret !== undefined) {
        const { id: secretId, folderId } = secret;
        return { tenantId, folderId, secretId, entryPath: null, entryName: null };
      }
      const [found] = await findSourceFolders(transaction, pathChainOf(place.folder));
      if (found === undefined) return undefined;
      const { entryPath } = sourcePlaceOf(found, place.folder);
      return { tenantId, folderId: found.folder.id, secretId: null, entryPath, entryName: place.name };
    },
  });
}
