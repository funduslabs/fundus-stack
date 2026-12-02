/**
 * The running sample product.
 */
export interface SampleProduct {
  /** Its base URL, where the fake platform's proxy forwards to. */
  readonly url: string;
  /** Its port on 127.0.0.1. */
  readonly port: number;
  /** Stops it. */
  readonly stop: () => Promise<void>;
}
