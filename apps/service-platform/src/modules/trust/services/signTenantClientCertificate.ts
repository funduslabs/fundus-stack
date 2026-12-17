import { FundusError } from "@fundusstack/core";
import { signCertificateRequest } from "@fundusstack/mtls";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { SignTenantClientCertificateInput } from "../../../interfaces/SignTenantClientCertificateInput.ts";
import { ensureTenantAuthority } from "./ensureTenantAuthority.ts";

/**
 * Signs the gateway's request for a client certificate of a tenant with
 * that tenant's authority: for TLS clients only, named `tenant <id>` and
 * `urn:fundus:tenant:<id>` whatever the request says, valid for
 * `durations.tenantClientCertificate`. The key stays with the gateway.
 * `400` `invalid_request` for a request that is not a signed ECDSA P-256 request.
 */
export async function signTenantClientCertificate(
  context: ApplicationContext,
  input: SignTenantClientCertificateInput,
): Promise<string> {
  const authority = await ensureTenantAuthority(context, input.tenantId);
  const signed = await signCertificateRequest({
    authority,
    request: input.request,
    commonName: `tenant ${input.tenantId}`,
    uris: [`urn:fundus:tenant:${input.tenantId}`],
    usages: ["client"],
    validForMs: context.config.durations.tenantClientCertificate,
  });
  if (!signed.isOk) throw new FundusError("invalid_request", signed.error.detail, { status: 400 });
  return signed.value.certificate;
}
