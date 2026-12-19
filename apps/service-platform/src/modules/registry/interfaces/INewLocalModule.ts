/**
 * A local module to store.
 */
export interface INewLocalModule {
  /** Id. */
  readonly id: string;
  /** The user it belongs to. */
  readonly userId: string;
  /** Slug. */
  readonly slug: string;
  /** Address: host `localhost` or `127.0.0.1`, with a port. */
  readonly url: string;
  /** Whether it is switched on. */
  readonly isEnabled: boolean;
}
