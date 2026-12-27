import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IPlatformDatabase } from "../interfaces/IPlatformDatabase.ts";
import type { IPlatformTransaction } from "../interfaces/IPlatformTransaction.ts";
import { requestErrorOf } from "../services/requestErrorOf.ts";

/**
 * Runs work in a transaction of the database: it commits when the work
 * returns `ok(…)` and rolls back when it returns `err(…)`, whose error is
 * then the result. A failed query or anything else the work throws rolls
 * back too and is the cause of a `500` `internal` (`requestErrorOf`).
 *
 * @param database - The pool of the application role.
 * @param work - The reads and writes.
 * @returns The value of the work, or why it failed.
 */
export async function runTransaction<TValue, TError extends IRequestError>(
  database: IPlatformDatabase,
  work: (transaction: IPlatformTransaction) => Promise<IResult<TValue, TError>>,
): Promise<IResult<TValue, TError | IRequestError>> {
  // The refusal of the work, kept here because Drizzle rolls back only on a thrown error.
  const outcome: { refusal?: TError } = {};
  const committed = await attempt(() =>
    database.transaction(async (transaction) => {
      const result = await work(transaction);
      if (result.isOk) return result.value;
      outcome.refusal = result.error;
      return transaction.rollback();
    }),
  );
  if (committed.isOk) return ok(committed.value);
  return err(outcome.refusal ?? requestErrorOf(committed.error));
}
