import { X509Certificate } from "node:crypto";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { authorizeCaller } from "./authorizeCaller.ts";
import { certificateAuthorityOf } from "./certificateAuthorityOf.ts";
import { sendJson } from "./sendJson.ts";

/**
 * `GET /api/platform/v1/organization/certificate-authority`: the certificate of
 * the caller's organisation's own authority, without its key, for a caller
 * with `platform.view_directory` (`403`).
 *
 * @param input - The request.
 * @returns Nothing once the answer is written, or the error to answer.
 */
export async function getCertificateAuthority(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const caller = await authorizeCaller(input, "platform_view_directory");
  if (!caller.isOk) return caller;
  const { tenantId } = caller.value;
  const { certificate } = await certificateAuthorityOf(input.state, tenantId);
  const x509 = new X509Certificate(certificate);
  sendJson(input.response, {
    status: 200,
    body: {
      data: {
        type: "certificate-authorities",
        id: tenantId,
        attributes: {
          certificate,
          subject: x509.subject,
          fingerprintSha256: x509.fingerprint256,
          validFrom: new Date(x509.validFrom).toISOString(),
          validUntil: new Date(x509.validTo).toISOString(),
        },
      },
    },
  });
  return ok(undefined);
}
