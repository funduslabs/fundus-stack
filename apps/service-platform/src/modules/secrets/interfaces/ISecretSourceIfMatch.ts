import type { ISecretSourceId } from "./ISecretSourceId.ts";

/** A source and the version of it the caller read. */
export interface ISecretSourceIfMatch extends ISecretSourceId {
  /** The `If-Match` header as sent. */
  readonly ifMatch: string;
}
