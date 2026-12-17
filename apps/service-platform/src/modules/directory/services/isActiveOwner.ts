import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { NewOwnerInput } from "../interfaces/NewOwnerInput.ts";
import { findUserById } from "../../../repositories/findUserById.ts";

/**
 * Whether the owner a document names is an active user of the
 * transaction's tenant.
 */
export async function isActiveOwner(_context: RequestContext, input: NewOwnerInput): Promise<boolean> {
  if (input.owner?.type !== "users") return false;
  const user = await findUserById(input.transaction, { userId: input.owner.id });
  return user?.status === "active";
}
