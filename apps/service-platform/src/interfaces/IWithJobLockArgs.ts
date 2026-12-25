import type { ICreateDatabaseArgs } from "./ICreateDatabaseArgs.ts";
import type { IPlatformDatabase } from "./IPlatformDatabase.ts";

/**
 * A background job that one replica runs at a time (`withJobLock`).
 */
export interface IWithJobLockArgs<TResult> {
  /** The database the job works on, whose pool it leaves alone. */
  readonly pool: Omit<ICreateDatabaseArgs, "poolSize">;
  /** The key of the job's advisory lock. */
  readonly key: number;
  /** The job, which does all its database work with the connection it is given. */
  readonly work: (database: IPlatformDatabase) => Promise<TResult>;
}
