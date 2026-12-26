import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateAddressCertificateAuthorityRequest } from "../interfaces/IUpdateAddressCertificateAuthorityRequest.ts";
import { toAddressCertificateAuthorityResource } from "./toAddressCertificateAuthorityResource.ts";
import { updateAddressCertificateAuthority } from "./updateAddressCertificateAuthority.ts";

/**
 * `PATCH /address-certificate-authorities/{id}`: changes the certificate
 * authority of the certificate authority of an address, or switches it on or off.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with the entry's id, the update document and its `If-Match`.
 * @returns The `200` with the entry as stored, or the error of the update, e.g. a stale `ETag`.
 */
export async function updateAddressCertificateAuthorityHandler(
  context: IRequestContext,
  input: IUpdateAddressCertificateAuthorityRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const addressCertificateAuthority = await updateAddressCertificateAuthority(context, {
    addressCertificateAuthorityId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!addressCertificateAuthority.isOk) return addressCertificateAuthority;
  return ok(
    createResourceResult({
      status: 200,
      resource: toAddressCertificateAuthorityResource(addressCertificateAuthority.value),
    }),
  );
}
