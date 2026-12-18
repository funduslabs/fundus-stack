import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { internalError } from "./internalError.ts";
import type { WorkContext } from "../interfaces/WorkContext.ts";
import type { TransactionInput } from "../interfaces/TransactionInput.ts";
import { findBuiltInRole } from "../repositories/findBuiltInRole.ts";

/**
 * The id of the tenant's built-in `owner` role. Every organization has one
 * from its creation.
 */
export async function ownerRoleIdOf(
  _context: WorkContext,
  input: TransactionInput,
): Promise<IResult<string, IRequestError>> {
  const owner = await findBuiltInRole(input.transaction, { builtIn: "owner" });
  if (owner === undefined) return err(internalError("The organization has no owner role."));
  return ok(owner.id);
}
