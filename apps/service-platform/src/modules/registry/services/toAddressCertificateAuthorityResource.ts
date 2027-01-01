import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IAddressCertificateAuthority } from "../../../interfaces/IAddressCertificateAuthority.ts";

/**
 * Turns the certificate authority of an address into its `address-certificate-authorities` resource.
 *
 * @param addressCertificateAuthority - The entry as stored.
 * @returns The `address-certificate-authorities` resource.
 */
export function toAddressCertificateAuthorityResource(
  addressCertificateAuthority: IAddressCertificateAuthority,
): IJsonApiResource {
  return {
    type: "address-certificate-authorities",
    id: addressCertificateAuthority.id,
    attributes: {
      service: addressCertificateAuthority.service,
      origin: addressCertificateAuthority.origin,
      certificateAuthority: addressCertificateAuthority.certificateAuthority,
      isBlocked: addressCertificateAuthority.isBlocked,
      createdAt: addressCertificateAuthority.createdAt.toISOString(),
      updatedAt: addressCertificateAuthority.updatedAt.toISOString(),
    },
    links: { self: `/api/platform/v1/address-certificate-authorities/${addressCertificateAuthority.id}` },
  };
}
