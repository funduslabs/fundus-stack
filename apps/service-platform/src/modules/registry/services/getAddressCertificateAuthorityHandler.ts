import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetAddressCertificateAuthorityRequest } from "../interfaces/IGetAddressCertificateAuthorityRequest.ts";
import { toAddressCertificateAuthorityResource } from "./toAddressCertificateAuthorityResource.ts";
import { readAddressCertificateAuthority } from "./readAddressCertificateAuthority.ts";

/**
 * `GET /address-certificate-authorities/{id}`: one certificate authority of an address of the calling service.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with the entry's id and sparse fieldsets.
 * @returns The `200` with the entry and its `ETag`, or the error of the lookup, e.g. `not_found`.
 */
export async function getAddressCertificateAuthorityHandler(
  context: IRequestContext,
  input: IGetAddressCertificateAuthorityRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const addressCertificateAuthority = await readAddressCertificateAuthority(context, {
    addressCertificateAuthorityId: input.path.id,
  });
  if (!addressCertificateAuthority.isOk) return addressCertificateAuthority;
  return ok(
    createResourceResult({
      status: 200,
      resource: toAddressCertificateAuthorityResource(addressCertificateAuthority.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
