import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IGetCertificateAuthorityRequest } from "../interfaces/IGetCertificateAuthorityRequest.ts";
import { toCertificateAuthorityResource } from "./toCertificateAuthorityResource.ts";
import { readTenantAuthority } from "./readTenantAuthority.ts";

/**
 * `GET /organization/certificate-authority`: the certificate of the
 * organization's authority, which its servers trust for the gateway.
 *
 * @param context - The context of the request, with its tenant and principal.
 * @param input - The validated request, whose query may select sparse fieldsets.
 * @returns `200` with the `certificate-authorities` resource, or the error of reading it.
 */
export async function getCertificateAuthorityHandler(
  context: IRequestContext,
  input: IGetCertificateAuthorityRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const certificate = await readTenantAuthority(context);
  if (!certificate.isOk) return certificate;
  return ok(
    createResourceResult({
      status: 200,
      resource: toCertificateAuthorityResource(tenant.value.id, certificate.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
