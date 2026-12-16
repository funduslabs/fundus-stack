import "reflect-metadata";
import { KeyObject } from "node:crypto";
import { X509Certificate, X509CertificateGenerator } from "@peculiar/x509";
import { err, ok, type IError, type IResult } from "@fundusstack/core";
import { CLOCK_SKEW_MS } from "./clockSkewMs.ts";
import { endEntityExtensionsOf } from "./endEntityExtensionsOf.ts";
import { generateKeyPair } from "./generateKeyPair.ts";
import type { IIssueCertificateArgs } from "./interfaces/IIssueCertificateArgs.ts";
import type { IIssuedCertificate } from "./interfaces/IIssuedCertificate.ts";
import { privateKeyMaterial } from "./privateKeyMaterial.ts";
import { randomSerialNumber } from "./randomSerialNumber.ts";
import { SIGNING_ALGORITHM } from "./signingAlgorithm.ts";
import { signingKeyOf } from "./signingKeyOf.ts";
import { wrapPrivateKey } from "./wrapPrivateKey.ts";

/**
 * Issues an end-entity certificate with a new ECDSA P-256 key, signed by
 * the authority: for a TLS client, a TLS server or both, with the names a
 * server is reached by. The certificate is valid from shortly before now,
 * so that a peer whose clock is a few minutes behind accepts it.
 *
 * @param args - The authority, the owner, its names and how long it is valid.
 * @returns The certificate and its key, or `invalid_request` when no usage
 * is given or the authority cannot sign.
 */
export async function issueCertificate(
  args: IIssueCertificateArgs,
): Promise<IResult<IIssuedCertificate, IError>> {
  const authorityKey = privateKeyMaterial.get(args.authority.privateKey);
  if (authorityKey === undefined || args.usages.length === 0) {
    return err({
      code: "invalid_request",
      detail: "The authority or the usages of the certificate are invalid.",
    });
  }
  const now = args.now ?? new Date();
  const expiresAt = new Date(now.getTime() + args.validForMs);
  try {
    const issuer = new X509Certificate(args.authority.certificate);
    const keys = await generateKeyPair();
    const certificate = await X509CertificateGenerator.create({
      serialNumber: randomSerialNumber(),
      subject: [{ CN: [args.commonName] }],
      issuer: issuer.subject,
      notBefore: new Date(now.getTime() - CLOCK_SKEW_MS),
      notAfter: expiresAt,
      publicKey: keys.publicKey,
      signingKey: await signingKeyOf(authorityKey),
      signingAlgorithm: SIGNING_ALGORITHM,
      extensions: await endEntityExtensionsOf({ args, issuer, publicKey: keys.publicKey }),
    });
    const privateKey = wrapPrivateKey(KeyObject.from(keys.privateKey));
    return ok({ certificate: certificate.toString("pem"), privateKey, expiresAt });
  } catch (cause) {
    return err({ code: "invalid_request", detail: "The authority cannot sign the certificate.", cause });
  }
}
