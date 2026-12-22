import type { ISecretFoldersQuery } from "./ISecretFoldersQuery.ts";
import type { ISecretsClient } from "./ISecretsClient.ts";

/** The arguments of `readSecretFolders`. */
export interface IReadSecretFoldersArgs {
  /** The client of the platform API. */
  readonly client: ISecretsClient;
  /** Which folders to read. */
  readonly query: ISecretFoldersQuery;
  /** Aborts the requests. */
  readonly signal: AbortSignal;
}
