import type { ISecretFolderResource } from "./ISecretFolderResource.ts";
import type { ISecretsClient } from "./ISecretsClient.ts";

/** The arguments of `readSecretLevel`. */
export interface IReadSecretLevelArgs {
  /** The client of the platform API. */
  readonly client: ISecretsClient;
  /** The folder that holds the level: the open one, or the one a secret source backs above it. */
  readonly folder: ISecretFolderResource;
  /** The path of the level, e.g. `/payments/db/eu`. */
  readonly path: string;
  /** Aborts the requests. */
  readonly signal: AbortSignal;
}
