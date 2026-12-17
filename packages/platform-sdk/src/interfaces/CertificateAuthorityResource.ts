import type { ApiError, RequestOptions } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { CertificateAuthority } from "./CertificateAuthority.ts";

/** The certificate authority of the organisation, `/organization/certificate-authority`; needs `platform.view_directory`. */
export interface CertificateAuthorityResource {
  /** `GET /organization/certificate-authority`: its certificate, fingerprint and validity. */
  readonly get: (options?: RequestOptions) => Promise<IResult<CertificateAuthority, ApiError>>;
}
