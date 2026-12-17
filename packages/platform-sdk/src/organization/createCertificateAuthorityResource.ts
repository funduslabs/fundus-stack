import { jsonApiAccept, signalOption } from "@fundusstack/api-client";
import { readResource } from "../http/platformJsonApi.ts";
import type { CertificateAuthority } from "../interfaces/CertificateAuthority.ts";
import type { CertificateAuthorityResource } from "../interfaces/CertificateAuthorityResource.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";

/** The certificate authority of the organisation (`/organization/certificate-authority`), read-only. */
export function createCertificateAuthorityResource(api: PlatformApi): CertificateAuthorityResource {
  return {
    get: (options) =>
      readResource<CertificateAuthority>(
        () =>
          api.GET("/api/platform/v1/organization/certificate-authority", {
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        { operation: "GET /organization/certificate-authority", type: "certificate-authorities" },
      ),
  };
}
