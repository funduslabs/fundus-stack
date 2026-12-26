import type { components } from "../../../generated/v1.ts";

/** The certificate authority of an address, registered by the calling service (`address-certificate-authorities`). */
export type IAddressCertificateAuthority = {
  readonly id: string;
} & Readonly<components["schemas"]["AddressCertificateAuthoritiesAttributes"]>;
