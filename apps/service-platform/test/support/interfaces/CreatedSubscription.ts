/**
 * A subscription the harness created.
 */
export interface CreatedSubscription {
  /** Id, `whs_…`. */
  readonly id: string;
  /** The signing secret, `whsec_…`. */
  readonly secret: string;
}
