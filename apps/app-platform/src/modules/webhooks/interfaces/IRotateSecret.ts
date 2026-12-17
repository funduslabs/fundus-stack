/** Rotates the signing secret of a subscription. */
export interface IRotateSecret {
  /** Asks the platform for a new secret. */
  readonly run: () => Promise<void>;
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
}
