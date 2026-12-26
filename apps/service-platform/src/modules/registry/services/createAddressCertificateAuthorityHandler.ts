import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateAddressCertificateAuthorityRequest } from "../interfaces/ICreateAddressCertificateAuthorityRequest.ts";
import { toAddressCertificateAuthorityResource } from "./toAddressCertificateAuthorityResource.ts";
import { createAddressCertificateAuthority } from "./createAddressCertificateAuthority.ts";

/**
 * `POST /address-certificate-authorities`: registers the certificate authority of an address of the calling service.
 *
 * @param context - The request's context: the calling service, tenant and logger.
 * @param input - The validated request with the attributes of the new entry.
 * @returns The `201` with the new entry, or the error of the registration, e.g. a taken origin.
 */
export async function createAddressCertificateAuthorityHandler(
  context: IRequestContext,
  input: ICreateAddressCertificateAuthorityRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const created = await createAddressCertificateAuthority(context, input.body.data.attributes);
  if (!created.isOk) return created;
  return ok(
    createResourceResult({ status: 201, resource: toAddressCertificateAuthorityResource(created.value) }),
  );
}
