import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IIsActiveOwnerArgs } from "../interfaces/IIsActiveOwnerArgs.ts";
import { findUserById } from "../../../repositories/findUserById.ts";

/**
 * Whether the owner a document names is an active user of the
 * transaction's tenant.
 *
 * @param _context - The request; not used.
 * @param input - The transaction to read in and the owner relationship of the document.
 * @returns Whether the owner is an active user; `false` for a missing owner or one of another type.
 */
export async function isActiveOwner(_context: IRequestContext, input: IIsActiveOwnerArgs): Promise<boolean> {
  if (input.owner?.type !== "users") return false;
  const user = await findUserById(input.transaction, { userId: input.owner.id });
  return user?.status === "active";
}
