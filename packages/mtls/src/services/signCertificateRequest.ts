import { err, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import type { ISignCertificateRequestArgs } from "../interfaces/ISignCertificateRequestArgs.ts";
import type { ISignedCertificate } from "../interfaces/ISignedCertificate.ts";
import { signPublicKey } from "./signPublicKey.ts";
import { loadX509 } from "./loadX509.ts";

/**
 * Signs a certificate request with the authority: only a request for an
 * ECDSA P-256 key whose signature shows that its sender holds the key. The
 * certificate gets the subject, names and usages of the arguments, not
 * those of the request, so the requester cannot choose its identity. The
 * private key never leaves the requester.
 *
 * @param args - The authority, the request, the owner, its names and how long the certificate is valid.
 * @returns The certificate, or `invalid_request` for a malformed, unsigned or other request.
 */
export async function signCertificateRequest(
  args: ISignCertificateRequestArgs,
): Promise<IResult<ISignedCertificate, IError>> {
  const refused: IResult<never, IError> = err({
    code: "invalid_request",
    detail: "The certificate request is not a signed ECDSA P-256 request.",
  });
  try {
    const { Pkcs10CertificateRequest } = await loadX509();
    const request = new Pkcs10CertificateRequest(args.request);
    const algorithm = request.publicKey.algorithm;
    const isP256 =
      algorithm.name === "ECDSA" && "namedCurve" in algorithm && algorithm.namedCurve === "P-256";
    if (!isP256 || !(await request.verify())) return refused;
    return await signPublicKey(args, await request.publicKey.export());
  } catch (cause) {
    return err({ code: "invalid_request", detail: "The certificate request cannot be read.", cause });
  }
}
