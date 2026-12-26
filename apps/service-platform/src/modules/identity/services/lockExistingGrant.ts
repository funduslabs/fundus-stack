import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { internalError } from "../../../services/internalError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IGrant } from "../interfaces/IGrant.ts";
import type { ILockGrantArgs } from "../interfaces/ILockGrantArgs.ts";
import { lockGrant } from "../repositories/lockGrant.ts";

/**
 * Reads and locks the grant a code or token belongs to, which the foreign
 * key keeps in place; `500` if it is missing all the same.
 *
 * @param transaction - The tenant's transaction.
 * @param input - The grant.
 * @returns The grant, or `internal`.
 */
export async function lockExistingGrant(
  transaction: ITenantTransaction,
  input: ILockGrantArgs,
): Promise<IResult<IGrant, IRequestError>> {
  const grant = await lockGrant(transaction, input);
  return grant === undefined ? err(internalError(`The grant ${input.grantId} is missing.`)) : ok(grant);
}
