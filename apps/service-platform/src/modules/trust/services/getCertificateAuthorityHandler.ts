import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  type IRequestError,
} from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IGetCertificateAuthorityRequest } from "../interfaces/IGetCertificateAuthorityRequest.ts";
import { toCertificateAuthorityResource } from "./toCertificateAuthorityResource.ts";
import { readTenantAuthority } from "./readTenantAuthority.ts";

/**
 * `GET /organization/certificate-authority`: the certificate of the
 * organization's authority, which its servers trust for the gateway.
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
