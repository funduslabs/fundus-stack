import type { IApiError, IRequestSettings } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { CertificateAuthority } from "./CertificateAuthority.ts";

/** The certificate authority of the organisation, `/organization/certificate-authority`; needs `platform.view_directory`. */
export interface CertificateAuthorityResource {
  /** `GET /organization/certificate-authority`: its certificate, fingerprint and validity. */
  readonly get: (options?: IRequestSettings) => Promise<IResult<CertificateAuthority, IApiError>>;
}
