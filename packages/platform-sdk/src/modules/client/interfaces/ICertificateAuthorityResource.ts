import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ICertificateAuthority } from "./ICertificateAuthority.ts";

/** The certificate authority of the organisation, `/organization/certificate-authority`; needs `platform.view_directory`. */
export interface ICertificateAuthorityResource {
  /** `GET /organization/certificate-authority`: its certificate, fingerprint and validity. */
  readonly get: (options?: IRequestSettings) => Promise<IResult<ICertificateAuthority, IApiError>>;
}
