import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import type { RealmTransactionWork } from "../interfaces/RealmTransactionWork.ts";
import { partitionOf } from "./partitionOf.ts";

/**
 * Runs work in a transaction of the realm: the tenant of a user, or the
 * operator partition. It rolls back when the work returns `err(…)`.
 *
 * @param context - The context of the request.
 * @param input - The realm and the work.
 * @returns The value of the work, or why it failed.
 */
export function runRealmTransaction<TValue, TError extends IRequestError>(
  context: RequestContext,
  input: RealmTransactionWork<TValue, TError>,
): Promise<IResult<TValue, TError | IRequestError>> {
  return runTenantTransaction(context, { tenantId: partitionOf(input.realm), work: input.work });
}
