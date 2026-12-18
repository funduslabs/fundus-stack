import type { IServiceAccount } from "./IServiceAccount.ts";

/** A service account as read, with the `ETag` of its representation. */
export interface IVersionedServiceAccount {
  /** The service account. */
  readonly serviceAccount: IServiceAccount;
  /** Its `ETag`; empty when the answer had none. */
  readonly etag: string;
}
