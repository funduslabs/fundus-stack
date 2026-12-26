import { attempt } from "@fundusstack/platform-sdk/core";
import { useHeldConnection } from "../clients/useHeldConnection.ts";
import { connectionWaitError } from "../errors/connectionWaitError.ts";
import { nestedConnectionError } from "../errors/nestedConnectionError.ts";
import type { IPlatformDatabase } from "../interfaces/IPlatformDatabase.ts";
import type { ILimitConnectionWaitArgs } from "../interfaces/ILimitConnectionWaitArgs.ts";

/**
 * Watches how the queries and transactions of a pool get their connection.
 * One that the driver gave up on, because no connection came free within
 * `queue_timeout`, fails with `503` `database_unavailable`: it was never
 * sent, and the work of a transaction never ran. Work that waits for a second
 * connection while its transaction holds the first gives the first back this
 * way, so transactions that wait for each other end by themselves. Only the
 * wait is limited: a query or transaction that has its connection may take as
 * long as it needs.
 *
 * It also reports every connection asked for inside an open transaction, also
 * when one is free: it is the mistake that makes transactions wait for each
 * other once the pool is full.
 *
 * @param database - The database over the pool, whose queries and transactions are watched.
 * @param input - The longest wait, and what to do when it is exceeded and when a connection is nested.
 * @returns The same database.
 */
export function limitConnectionWait(
  database: IPlatformDatabase,
  input: ILimitConnectionWaitArgs,
): IPlatformDatabase {
  const take = async <TResult>(statement: string, run: () => Promise<TResult>): Promise<TResult> => {
    if (useHeldConnection().getStore()?.isOpen() === true) {
      input.onNested({ statement, error: nestedConnectionError() });
    }
    const taken = await attempt(run);
    if (taken.isOk) return taken.value;
    if (!isQueueTimeout(taken.error)) return Promise.reject(taken.error);
    input.onExceeded();
    return Promise.reject(connectionWaitError(input.waitMs));
  };
  const begin = database.transaction.bind(database);
  const transaction: IPlatformDatabase["transaction"] = (work, config) =>
    take("begin", () => begin((open) => holdConnection(() => work(open)), config));
  // Every query outside a transaction is prepared by this session; a transaction has one of its own.
  const { session } = database._;
  const prepare = session.prepareQuery.bind(session);
  const prepareQuery = (...query: Parameters<typeof prepare>): ReturnType<typeof prepare> => {
    const prepared = prepare(...query);
    const execute = prepared.execute.bind(prepared);
    return Object.assign(prepared, {
      execute: (values?: Record<string, unknown>) => take(query[0].sql, () => execute(values)),
    });
  };
  Object.assign(session, { prepareQuery });
  return Object.assign(database, { transaction });
}

/** Runs the work of a transaction as the holder of its connection. */
async function holdConnection<TResult>(work: () => Promise<TResult>): Promise<TResult> {
  let isOpen = true;
  try {
    return await useHeldConnection().run({ isOpen: () => isOpen }, work);
  } finally {
    isOpen = false;
  }
}

/** Whether the driver gave up waiting for a connection; Drizzle wraps the error of a single query. */
function isQueueTimeout(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return ("code" in error && error.code === "QUEUE_TIMEOUT") || isQueueTimeout(error.cause);
}
