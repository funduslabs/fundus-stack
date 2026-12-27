import type { ISecretEntry } from "@fundusstack/server-sdk/secrets";
import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IListSecretFolderEntriesRequest } from "./IListSecretFolderEntriesRequest.ts";
import type { IReadSourcePageArgs } from "./IReadSourcePageArgs.ts";

/** Input of `browseSource`. */
export interface IBrowseSourceArgs extends Pick<IReadSourcePageArgs, "tenant" | "place"> {
  /** The validated query. */
  readonly query: IListSecretFolderEntriesRequest["query"];
  /** Turns an entry into its resource. */
  readonly toResource: (entry: ISecretEntry) => IJsonApiResource;
}
