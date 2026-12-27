import { err, ok, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import { CLOCK_SKEW_MS } from "../constants/CLOCK_SKEW_MS.ts";
import { endEntityExtensionsOf } from "./endEntityExtensionsOf.ts";
import type { IIssueCertificateArgs } from "../interfaces/IIssueCertificateArgs.ts";
import type { ISignedCertificate } from "../interfaces/ISignedCertificate.ts";
import { usePrivateKeyMaterial } from "../clients/usePrivateKeyMaterial.ts";
import { randomSerialNumber } from "./randomSerialNumber.ts";
import { SIGNING_ALGORITHM } from "../constants/SIGNING_ALGORITHM.ts";
import { signingKeyOf } from "./signingKeyOf.ts";
import { loadX509 } from "./loadX509.ts";

/**
 * Signs an end-entity certificate for a public key with the authority: the
 * subject, names and usages of the arguments, valid from shortly before now.
 *
 * @param args - The authority, the owner, its names and how long it is valid.
 * @param publicKey - The public key the certificate is for.
 * @returns The certificate, or `invalid_request` when no usage is given or the authority cannot sign.
 */
export async function signPublicKey(
  args: IIssueCertificateArgs,
  publicKey: CryptoKey,
): Promise<IResult<ISignedCertificate, IError>> {
  const authorityKey = usePrivateKeyMaterial().get(args.authority.privateKey);
  if (authorityKey === undefined || args.usages.length === 0) {
    return err({
      code: "invalid_request",
      detail: "The authority or the usages of the certificate are invalid.",
    });
  }
  const now = args.now ?? new Date();
  const expiresAt = new Date(now.getTime() + args.validForMs);
  try {
    const { X509Certificate, X509CertificateGenerator } = await loadX509();
    const issuer = new X509Certificate(args.authority.certificate);
    const certificate = await X509CertificateGenerator.create({
      serialNumber: randomSerialNumber(),
      subject: [{ CN: [args.commonName] }],
      issuer: issuer.subject,
      notBefore: new Date(now.getTime() - CLOCK_SKEW_MS),
      notAfter: expiresAt,
      publicKey,
      signingKey: await signingKeyOf(authorityKey),
      signingAlgorithm: SIGNING_ALGORITHM,
      extensions: await endEntityExtensionsOf({ args, issuer, publicKey }),
    });
    return ok({ certificate: certificate.toString("pem"), expiresAt });
  } catch (cause) {
    return err({ code: "invalid_request", detail: "The authority cannot sign the certificate.", cause });
  }
}
