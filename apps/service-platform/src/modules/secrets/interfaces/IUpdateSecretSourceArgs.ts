import type { ISecretSourceIfMatch } from "./ISecretSourceIfMatch.ts";
import type { IUpdateSecretSourceRequest } from "./IUpdateSecretSourceRequest.ts";

/** Input of `updateSecretSource`. */
export interface IUpdateSecretSourceArgs extends ISecretSourceIfMatch {
  /** The id in the document, which must be that of the path. */
  readonly documentId: string;
  /** The requested changes. */
  readonly attributes: IUpdateSecretSourceRequest["body"]["data"]["attributes"];
}
