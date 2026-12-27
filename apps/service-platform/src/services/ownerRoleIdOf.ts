import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { internalError } from "./internalError.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import type { ITransaction } from "../interfaces/ITransaction.ts";
import { findBuiltInRole } from "../repositories/findBuiltInRole.ts";

/**
 * The id of the tenant's built-in `owner` role. Every organization has one
 * from its creation.
 *
 * @param _context - The work context, unused.
 * @param input - The transaction of the tenant.
 * @returns The id of the role, or `internal` when the organization has none.
 */
export async function ownerRoleIdOf(
  _context: IWorkContext,
  input: ITransaction,
): Promise<IResult<string, IRequestError>> {
  const owner = await findBuiltInRole(input.transaction, { builtIn: "owner" });
  if (owner === undefined) return err(internalError("The organization has no owner role."));
  return ok(owner.id);
}
