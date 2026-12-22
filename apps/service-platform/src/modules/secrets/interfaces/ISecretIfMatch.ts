import type { ISecretId } from "./ISecretId.ts";

/** A secret and the version of it the caller read. */
export interface ISecretIfMatch extends ISecretId {
  /** The `If-Match` header as sent. */
  readonly ifMatch: string;
}
