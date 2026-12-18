import type { ServiceAccount } from "./ServiceAccount.ts";

/** A service account as read, with the `ETag` of its representation. */
export interface VersionedServiceAccount {
  /** The service account. */
  readonly serviceAccount: ServiceAccount;
  /** Its `ETag`; empty when the answer had none. */
  readonly etag: string;
}
