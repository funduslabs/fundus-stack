import type { IIdentityProvider } from "./IIdentityProvider.ts";

/** An identity provider read on its own, with the `ETag` that changing or deleting it needs. */
export type IVersionedIdentityProvider = IIdentityProvider & {
  /** The strong `ETag` of the answer; pass it to `update` or `delete`. */
  readonly etag: string;
};
