import type { ISecretUri } from "@fundusstack/platform-sdk/secrets";
import type { ISecretsClient } from "./ISecretsClient.ts";

/** The arguments of `readSecretsByUri`. */
export interface IReadSecretsByUriArgs {
  /** The client of the platform API. */
  readonly client: ISecretsClient;
  /** The references to read. */
  readonly uris: readonly ISecretUri[];
  /** Aborts the requests. */
  readonly signal: AbortSignal;
}
