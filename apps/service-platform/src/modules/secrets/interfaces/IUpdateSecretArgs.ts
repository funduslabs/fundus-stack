import type { ISecretIfMatch } from "./ISecretIfMatch.ts";

/** Input of `updateSecret`. */
export interface IUpdateSecretArgs extends ISecretIfMatch {
  /** The id in the document, which must be that of the path. */
  readonly documentId: string;
  /** The new value, which replaces the old one. */
  readonly value?: string | undefined;
  /** The new description. */
  readonly description?: string | undefined;
}
