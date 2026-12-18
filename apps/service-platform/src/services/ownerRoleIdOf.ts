import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { internalError } from "./internalError.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { TransactionInput } from "../interfaces/TransactionInput.ts";
import { findBuiltInRole } from "../repositories/findBuiltInRole.ts";

/**
 * The id of the tenant's built-in `owner` role. Every organization has one
 * from its creation.
 */
export async function ownerRoleIdOf(
  _context: ApplicationContext,
  input: TransactionInput,
): Promise<IResult<string, RequestError>> {
  const owner = await findBuiltInRole(input.transaction, { builtIn: "owner" });
  if (owner === undefined) return err(internalError("The organization has no owner role."));
  return ok(owner.id);
}
