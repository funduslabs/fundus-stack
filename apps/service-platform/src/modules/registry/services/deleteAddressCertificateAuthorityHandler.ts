import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteAddressCertificateAuthorityRequest } from "../interfaces/IDeleteAddressCertificateAuthorityRequest.ts";
import { deleteAddressCertificateAuthority } from "./deleteAddressCertificateAuthority.ts";

/**
 * `DELETE /address-certificate-authorities/{id}`: removes the certificate authority of an address of the calling service.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with the entry's id and its `If-Match`.
 * @returns The `204`, or the error of the removal, e.g. an unknown entry or a stale `ETag`.
 */
export async function deleteAddressCertificateAuthorityHandler(
  context: IRequestContext,
  input: IDeleteAddressCertificateAuthorityRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteAddressCertificateAuthority(context, {
    addressCertificateAuthorityId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!done.isOk) return done;
  return ok({ status: 204 });
}
