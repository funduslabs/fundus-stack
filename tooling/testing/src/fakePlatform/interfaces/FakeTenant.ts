/**
 * What the fake platform keeps of an organisation.
 */
export interface FakeTenant {
  /** The tenant id. */
  readonly id: string;
  /** Whether the product is enabled for it. */
  enabled: boolean;
}
