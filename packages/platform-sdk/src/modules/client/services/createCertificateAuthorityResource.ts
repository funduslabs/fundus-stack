import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import { readResource } from "./readResource.ts";
import type { ICertificateAuthorityResource } from "../interfaces/ICertificateAuthorityResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import { certificateAuthoritySchema } from "../schemas/certificateAuthoritySchema.ts";

/**
 * The certificate authority of the organisation (`/organization/certificate-authority`), read-only.
 *
 * @param api - The platform API the requests go through.
 * @returns The certificate authority resource.
 */
export function createCertificateAuthorityResource(api: IPlatformApi): ICertificateAuthorityResource {
  return {
    get: (options) =>
      readResource(
        () =>
          api.GET("/api/platform/v1/organization/certificate-authority", {
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        {
          operation: "GET /organization/certificate-authority",
          type: "certificate-authorities",
          schema: certificateAuthoritySchema,
        },
      ),
  };
}
