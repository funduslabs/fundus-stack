import type { IAddressCertificateAuthority } from "../../../interfaces/IAddressCertificateAuthority.ts";

/**
 * The cursor value of the certificate authority of an address for a sort field.
 *
 * @param addressCertificateAuthority - The entry on the page.
 * @param field - The sort field: `createdAt`, `origin`, or any other for the id.
 * @returns The value the cursor holds for the field; a time as ISO 8601.
 */
export function addressCertificateAuthoritySortValueOf(
  addressCertificateAuthority: IAddressCertificateAuthority,
  field: string,
): string {
  if (field === "createdAt") return addressCertificateAuthority.createdAt.toISOString();
  return field === "origin" ? addressCertificateAuthority.origin : addressCertificateAuthority.id;
}
