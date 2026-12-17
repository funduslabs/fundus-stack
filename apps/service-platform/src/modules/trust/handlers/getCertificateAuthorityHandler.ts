import { createResourceResult, type OperationResult, parseFieldsets } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { GetCertificateAuthorityRequest } from "../interfaces/GetCertificateAuthorityRequest.ts";
import { toCertificateAuthorityResource } from "../mappers/toCertificateAuthorityResource.ts";
import { readTenantAuthority } from "../services/readTenantAuthority.ts";

/**
 * `GET /organization/certificate-authority`: the certificate of the
 * organization's authority, which its servers trust for the gateway.
 */
export async function getCertificateAuthorityHandler(
  context: RequestContext,
  input: GetCertificateAuthorityRequest,
): Promise<OperationResult> {
  const certificate = await readTenantAuthority(context);
  return createResourceResult({
    status: 200,
    resource: toCertificateAuthorityResource(requestTenantOf(context).id, certificate),
    fieldsets: parseFieldsets(input.query),
  });
}
