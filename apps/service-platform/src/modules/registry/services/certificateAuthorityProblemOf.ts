import { attemptSync } from "@fundusstack/platform-sdk/core";
import { X509Certificate } from "node:crypto";

/** One PEM block of a certificate. */
const CERTIFICATE_BLOCK = /-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/gu;

/** The most certificates a bundle may hold: a root and its intermediates. */
const MAX_CERTIFICATES = 10;

/**
 * What is wrong with a PEM that is to be the certificate authority of a
 * customer service, or `undefined` when it is usable: it must hold nothing
 * but certificates (at most ten), each of them parsable, a certificate
 * authority (`basicConstraints` `CA:TRUE`) and not expired.
 *
 * @param pem - The PEM text to check, one or more certificates.
 * @returns A sentence that says what is wrong, or `undefined` when the PEM is usable.
 */
export function certificateAuthorityProblemOf(pem: string): string | undefined {
  const blocks = pem.match(CERTIFICATE_BLOCK) ?? [];
  if (blocks.length === 0) return "The value holds no PEM certificate.";
  if (pem.replace(CERTIFICATE_BLOCK, "").trim() !== "") return "The value holds more than PEM certificates.";
  if (blocks.length > MAX_CERTIFICATES) return `The value holds more than ${MAX_CERTIFICATES} certificates.`;
  for (const [index, block] of blocks.entries()) {
    const parsed = attemptSync(() => new X509Certificate(block));
    if (!parsed.isOk) return `Certificate ${index + 1} cannot be read.`;
    const certificate = parsed.value;
    if (!certificate.ca) return `Certificate ${index + 1} is not a certificate authority.`;
    if (Date.parse(certificate.validTo) < Date.now()) return `Certificate ${index + 1} has expired.`;
  }
  return undefined;
}
