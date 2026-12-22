/** The value of a secret while the page shows it. */
export interface IRevealedValue {
  /** The value; none while it is hidden. */
  readonly value: string | undefined;
  /** Whether the platform is being asked for it. */
  readonly isPending: boolean;
  /** Why the platform did not show it. */
  readonly error: Error | null;
  /** Asks the platform for the value. */
  readonly reveal: () => void;
  /** Drops the value. */
  readonly hide: () => void;
}
