import type { ISecretUri } from "@fundusstack/secrets/reference";
import type { ISecretsClient } from "./ISecretsClient.ts";

/** The arguments of `lookUpSecret`. */
export interface ILookUpSecretArgs {
  /** The client of the platform API. */
  readonly client: ISecretsClient;
  /** The reference to look up. */
  readonly uri: ISecretUri;
  /** Aborts the requests. */
  readonly signal: AbortSignal;
}
