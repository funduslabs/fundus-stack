import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { TransactionInput } from "../interfaces/TransactionInput.ts";
import { findBuiltInRole } from "../repositories/findBuiltInRole.ts";

/**
 * The id of the tenant's built-in `owner` role. Every organization has one
 * from its creation.
 */
export async function ownerRoleIdOf(_context: ApplicationContext, input: TransactionInput): Promise<string> {
  const owner = await findBuiltInRole(input.transaction, { builtIn: "owner" });
  if (owner === undefined) throw new Error("The organization has no owner role.");
  return owner.id;
}
