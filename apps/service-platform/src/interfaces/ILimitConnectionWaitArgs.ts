/**
 * How long a transaction may wait for a connection of the pool.
 */
export interface ILimitConnectionWaitArgs {
  /** The longest wait, in milliseconds. */
  readonly waitMs: number;
  /** Called for every transaction that waited longer, before it fails. */
  readonly onExceeded: () => void;
}
