/**
 * The connection an open transaction holds, as the code that runs inside of
 * it sees it (`useHeldConnection`).
 */
export interface IHeldConnection {
  /** Whether the transaction still runs; work it started and did not wait for may outlive it. */
  readonly isOpen: () => boolean;
}
