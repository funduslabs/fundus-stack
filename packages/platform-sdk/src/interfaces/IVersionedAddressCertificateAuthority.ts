import type { IAddressCertificateAuthority } from "./IAddressCertificateAuthority.ts";

/** The certificate authority of an address read on its own, with the `ETag` that changing or removing it needs. */
export type IVersionedAddressCertificateAuthority = IAddressCertificateAuthority & {
  /** The strong `ETag` of the answer; pass it to `update` or `delete`. */
  readonly etag: string;
};
