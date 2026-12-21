import type { IFakeSecretResolution } from "./IFakeSecretResolution.ts";
import type { IRemoveSecretArgs } from "./IRemoveSecretArgs.ts";
import type { ISetSecretArgs } from "./ISetSecretArgs.ts";

/** A running fake secret source, made by `startFakeSecretSource`. */
export interface IFakeSecretSource {
  /** The URL to register the source with; also the `aud` its tokens must have. */
  readonly url: string;
  /** Every entry asked for with `POST /secret-resolutions`, in order. */
  readonly resolutions: readonly IFakeSecretResolution[];
  /** Adds or replaces a secret of a tenant; its version changes. */
  setSecret(input: ISetSecretArgs): void;
  /** Removes a secret, so it is not found. */
  removeSecret(input: IRemoveSecretArgs): void;
  /** Whether the source can serve; when not, every authenticated request is `503 secret_source_unavailable`. */
  setAvailable(isAvailable: boolean): void;
  /** Stops the server; its URL is then unreachable. */
  stop(): Promise<void>;
}
