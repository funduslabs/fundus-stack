import type { INestedConnection } from "./INestedConnection.ts";

/**
 * What `limitConnectionWait` tells of the connections of a pool.
 */
export interface ILimitConnectionWaitArgs {
  /** The longest wait for a connection, in milliseconds, which the driver ends. */
  readonly waitMs: number;
  /** Called for every query and transaction that waited longer, before it fails. */
  readonly onExceeded: () => void;
  /** Called for every connection that is asked for inside an open transaction. */
  readonly onNested: (nested: INestedConnection) => void;
}
