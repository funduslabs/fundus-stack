import type { IRemoveSecretArgs } from "./IRemoveSecretArgs.ts";
import type { IFakeSecretResolution } from "./IFakeSecretResolution.ts";

/** A running fake secret provider, made by `startFakeSecretProvider`. */
export interface IFakeSecretProvider {
  /** The setting a service gets as the address of its secret provider. */
  readonly address: string;
  /** Every reference asked for, in order. */
  readonly resolutions: readonly IFakeSecretResolution[];
  /** Adds or replaces a secret of a tenant. */
  setSecret(input: IRemoveSecretArgs & { readonly secret: string }): void;
  /** Removes a secret, so the reference is unknown. */
  removeSecret(input: IRemoveSecretArgs): void;
  /** Stops the server; its address is then unreachable. */
  stop(): Promise<void>;
}
