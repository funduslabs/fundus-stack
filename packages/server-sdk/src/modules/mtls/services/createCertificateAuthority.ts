import { KeyObject } from "node:crypto";
import { CLOCK_SKEW_MS } from "../constants/CLOCK_SKEW_MS.ts";
import { generateKeyPair } from "./generateKeyPair.ts";
import type { ICertificateAuthority } from "../interfaces/ICertificateAuthority.ts";
import type { ICreateCertificateAuthorityArgs } from "../interfaces/ICreateCertificateAuthorityArgs.ts";
import { randomSerialNumber } from "./randomSerialNumber.ts";
import { SIGNING_ALGORITHM } from "../constants/SIGNING_ALGORITHM.ts";
import { wrapPrivateKey } from "./wrapPrivateKey.ts";
import { loadX509 } from "./loadX509.ts";

/**
 * Creates a certificate authority: a new ECDSA P-256 key and a self-signed
 * certificate that may sign end-entity certificates only (path length 0).
 * An authority is meant to stay the same for years, while the certificates
 * it issues rotate.
 *
 * @param args - The name of the authority and how long it is valid.
 * @returns The certificate of the authority and its private key.
 */
export async function createCertificateAuthority(
  args: ICreateCertificateAuthorityArgs,
): Promise<ICertificateAuthority> {
  const {
    BasicConstraintsExtension,
    KeyUsageFlags,
    KeyUsagesExtension,
    SubjectKeyIdentifierExtension,
    X509CertificateGenerator,
  } = await loadX509();
  const now = args.now ?? new Date();
  const keys = await generateKeyPair();
  const certificate = await X509CertificateGenerator.createSelfSigned({
    serialNumber: randomSerialNumber(),
    name: [{ CN: [args.commonName] }],
    notBefore: new Date(now.getTime() - CLOCK_SKEW_MS),
    notAfter: new Date(now.getTime() + args.validForMs),
    keys,
    signingAlgorithm: SIGNING_ALGORITHM,
    extensions: [
      new BasicConstraintsExtension(true, 0, true),
      new KeyUsagesExtension(KeyUsageFlags.keyCertSign | KeyUsageFlags.cRLSign, true),
      await SubjectKeyIdentifierExtension.create(keys.publicKey),
    ],
  });
  return {
    certificate: certificate.toString("pem"),
    privateKey: wrapPrivateKey(KeyObject.from(keys.privateKey)),
  };
}
