import type { ISecretsClient } from "./ISecretsClient.ts";

/** The arguments of `readSourceEntries`. */
export interface IReadSourceEntriesArgs {
  /** The client of the platform API. */
  readonly client: ISecretsClient;
  /** The id of the folder the source backs. */
  readonly folderId: string;
  /** The path below that folder, `/` for the folder itself. */
  readonly path: string;
  /** The cursor of the page to start at; the first page without it. */
  readonly after?: string;
  /** Aborts the requests. */
  readonly signal: AbortSignal;
}
