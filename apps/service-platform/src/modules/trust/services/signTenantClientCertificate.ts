import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { signCertificateRequest } from "@fundusstack/server-sdk/mtls";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { ISignTenantClientCertificateArgs } from "../../../interfaces/ISignTenantClientCertificateArgs.ts";
import { ensureTenantAuthority } from "./ensureTenantAuthority.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Signs the gateway's request for a client certificate of a tenant with
 * that tenant's authority: for TLS clients only, named `tenant <id>` and
 * `urn:fundus:tenant:<id>` whatever the request says, valid for
 * `durations.tenantClientCertificate`. The key stays with the gateway.
 * `400` `invalid_request` for a request that is not a signed ECDSA P-256 request.
 *
 * @param context - The context of the work, used to reach the tenant's authority.
 * @param input - The tenant and the gateway's PEM certificate signing request.
 * @returns The signed PEM certificate, or `invalid_request` or the error of the authority.
 */
export async function signTenantClientCertificate(
  context: IWorkContext,
  input: ISignTenantClientCertificateArgs,
): Promise<IResult<string, IRequestError>> {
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
