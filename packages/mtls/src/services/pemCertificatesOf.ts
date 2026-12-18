/** One certificate block of a PEM text. */
const CERTIFICATE_BLOCK = /-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/gu;

/**
 * The certificates of a PEM text, each as its own PEM block.
 *
 * @param pem - Text with one or more certificates.
 * @returns The blocks, in their order.
 */
export function pemCertificatesOf(pem: string): string[] {
  return pem.match(CERTIFICATE_BLOCK) ?? [];
}
