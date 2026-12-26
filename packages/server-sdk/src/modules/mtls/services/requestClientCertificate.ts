import { createPrivateKey, X509Certificate } from "node:crypto";
import { err, ok, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import { useClientKeyMaterial } from "../clients/useClientKeyMaterial.ts";
import { createCertificateRequest } from "./createCertificateRequest.ts";
import type { ICreateRenewingCertificateArgs } from "../interfaces/ICreateRenewingCertificateArgs.ts";
import type { IClientCertificate } from "../interfaces/IClientCertificate.ts";
import { revealPrivateKey } from "./revealPrivateKey.ts";

/**
 * Asks the authority for a client certificate of a new key: creates the
 * key and the request, sends the request and checks that the answer is a
 * certificate of that key.
 *
 * @param args - The common name and how the request is sent.
 * @param version - The version of the new certificate.
 * @returns The certificate and when to renew it, or the error of the request.
 */
export async function requestClientCertificate(
  args: ICreateRenewingCertificateArgs,
  version: number,
): Promise<IResult<{ readonly certificate: IClientCertificate; readonly renewAt: number }, IError>> {
  const { request, privateKey } = await createCertificateRequest(args.commonName);
  const pem = revealPrivateKey(privateKey);
  if (!pem.isOk) return pem;
  const answer = await args.requestCertificate(request);
  if (!answer.isOk) return answer;
  try {
    const parsed = new X509Certificate(answer.value);
    if (!parsed.checkPrivateKey(createPrivateKey(pem.value))) {
      return err({
        code: "bad_gateway",
        detail: "The authority answered with a certificate of another key.",
      });
    }
    const validFrom = Date.parse(parsed.validFrom);
    const expiresAt = new Date(parsed.validTo);
    const certificate: IClientCertificate = Object.freeze({ version, certificate: answer.value, expiresAt });
    useClientKeyMaterial().set(certificate, pem.value);
    const renewAt = validFrom + (expiresAt.getTime() - validFrom) * (args.renewAfter ?? 2 / 3);
    return ok({ certificate, renewAt });
  } catch (cause) {
    return err({ code: "bad_gateway", detail: "The authority answered with no certificate.", cause });
  }
}
