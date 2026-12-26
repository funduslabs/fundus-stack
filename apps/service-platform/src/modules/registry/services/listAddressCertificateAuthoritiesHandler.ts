import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListAddressCertificateAuthoritiesRequest } from "../interfaces/IListAddressCertificateAuthoritiesRequest.ts";
import { toAddressCertificateAuthorityResource } from "./toAddressCertificateAuthorityResource.ts";
import { listAddressCertificateAuthorities } from "./listAddressCertificateAuthorities.ts";

/**
 * `GET /address-certificate-authorities`: a page of the calling service's certificate authorities of addresses.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with sort, page and sparse fieldsets.
 * @returns The `200` with the page and its links, or the error of the listing, e.g. a bad cursor.
 */
export async function listAddressCertificateAuthoritiesHandler(
  context: IRequestContext,
  input: IListAddressCertificateAuthoritiesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listAddressCertificateAuthorities(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((addressCertificateAuthority) =>
        applySparseFieldsets({
          resource: toAddressCertificateAuthorityResource(addressCertificateAuthority),
          fieldsets,
        }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
