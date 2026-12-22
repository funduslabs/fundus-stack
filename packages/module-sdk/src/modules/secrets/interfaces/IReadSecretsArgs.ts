import type { ISecretsClient } from "./ISecretsClient.ts";
import type { ISecretsQuery } from "./ISecretsQuery.ts";

/** The arguments of `readSecrets`. */
export interface IReadSecretsArgs {
  /** The client of the platform API. */
  readonly client: ISecretsClient;
  /** Which secrets to read. */
  readonly query: ISecretsQuery;
  /** Aborts the requests. */
  readonly signal: AbortSignal;
}
