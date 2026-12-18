import { err, type IResult, ok } from "@fundusstack/core";
import { signCertificateRequest } from "@fundusstack/mtls";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { SignTenantClientCertificateInput } from "../../../interfaces/SignTenantClientCertificateInput.ts";
import { ensureTenantAuthority } from "./ensureTenantAuthority.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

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
): Promise<IResult<string, RequestError>> {
  const authority = await ensureTenantAuthority(context, input.tenantId);
  if (!authority.isOk) return authority;
  const signed = await signCertificateRequest({
    authority: authority.value,
    request: input.request,
    commonName: `tenant ${input.tenantId}`,
    uris: [`urn:fundus:tenant:${input.tenantId}`],
    usages: ["client"],
    validForMs: usePlatformConfig().durations.tenantClientCertificate,
  });
  if (!signed.isOk) return err({ code: "invalid_request", detail: signed.error.detail, cause: signed.error });
  return ok(signed.value.certificate);
}
