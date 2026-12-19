import { createHash, createPrivateKey, createPublicKey, type KeyObject, X509Certificate } from "node:crypto";
import { FundusError } from "@fundusstack/core";
import type { ClientCertificate } from "./interfaces/ClientCertificate.ts";

/** The first PEM certificate block. */
const CERTIFICATE_PATTERN = /-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/;

/** A PEM private key block (PKCS#8 or PKCS#1). */
const PRIVATE_KEY_PATTERN = /-----BEGIN (?:RSA )?PRIVATE KEY-----[\s\S]+?-----END (?:RSA )?PRIVATE KEY-----/;

/** The smallest RSA key accepted for signing client assertions. */
const MIN_RSA_BITS = 2048;

/**
 * Reads the certificate and RSA private key of `clientCertificate` auth
 * from one PEM text, checks that they belong together and computes the
 * thumbprint Entra ID matches the certificate by. Any problem is
 * `invalid_config` without the PEM or the parser's message.
 *
 * @param pem - One PEM text with the certificate and its RSA private key.
 * @returns The certificate, its private key and its SHA-256 thumbprint.
 */
export function loadClientCertificate(pem: string): ClientCertificate {
  const { certificate, privateKey } = parsePem(pem);
  if (privateKey.asymmetricKeyType !== "rsa") throw invalid("needs an RSA key");
  if ((privateKey.asymmetricKeyDetails?.modulusLength ?? 0) < MIN_RSA_BITS) {
    throw invalid(`needs an RSA key of at least ${MIN_RSA_BITS} bits`);
  }
  const publicOfKey = createPublicKey(privateKey).export({ type: "spki", format: "der" });
  if (!publicOfKey.equals(certificate.publicKey.export({ type: "spki", format: "der" }))) {
    throw invalid("has a private key that does not belong to the certificate");
  }
  return {
    privateKey,
    thumbprintSha256: createHash("sha256").update(certificate.raw).digest("base64url"),
  };
}

/** The first certificate and private key of the PEM text, parsed. */
function parsePem(pem: string): { certificate: X509Certificate; privateKey: KeyObject } {
  const certificateText = CERTIFICATE_PATTERN.exec(pem)?.[0];
  const keyText = PRIVATE_KEY_PATTERN.exec(pem)?.[0];
  if (certificateText === undefined || keyText === undefined) {
    throw invalid("needs a PEM certificate and an unencrypted PEM private key");
  }
  try {
    return { certificate: new X509Certificate(certificateText), privateKey: createPrivateKey(keyText) };
  } catch {
    throw invalid("could not be read");
  }
}

/** `invalid_config` for the client certificate. */
function invalid(problem: string): FundusError {
  return new FundusError("invalid_config", `The Azure client certificate ${problem}.`);
}
