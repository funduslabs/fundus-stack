import type { FakeSecretInput } from "./FakeSecretInput.ts";
import type { FakeSecretResolution } from "./FakeSecretResolution.ts";

/** A running fake secret provider, made by `startFakeSecretProvider`. */
export interface FakeSecretProvider {
  /** The setting a service gets as the address of its secret provider. */
  readonly address: string;
  /** Every reference asked for, in order. */
  readonly resolutions: readonly FakeSecretResolution[];
  /** Adds or replaces a secret of a tenant. */
  setSecret(input: FakeSecretInput & { readonly secret: string }): void;
  /** Removes a secret, so the reference is unknown. */
  removeSecret(input: FakeSecretInput): void;
  /** Stops the server; its address is then unreachable. */
  stop(): Promise<void>;
}
