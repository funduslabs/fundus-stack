/**
 * The running sample product.
 */
export interface SampleProduct {
  /** Its base URL, where the fake platform's proxy forwards to. */
  readonly url: string;
  /** Stops it. */
  readonly stop: () => Promise<void>;
}
