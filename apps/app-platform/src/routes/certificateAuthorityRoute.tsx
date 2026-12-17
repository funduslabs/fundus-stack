import { type AnyRoute, createRoute } from "@tanstack/react-router";
import { CERTIFICATE_AUTHORITY_PATH } from "../constants/CERTIFICATE_AUTHORITY_PATH.ts";
import { CertificateAuthorityPage } from "../modules/trust/components/CertificateAuthorityPage.tsx";

/**
 * The route of the organization's certificate authority,
 * `/organization/certificate-authority`, below the host's layout.
 *
 * @param parentRoute The layout route of the console.
 * @returns The route.
 */
export const certificateAuthorityRoute = (parentRoute: AnyRoute): AnyRoute =>
  createRoute({
    getParentRoute: () => parentRoute,
    path: CERTIFICATE_AUTHORITY_PATH,
    component: CertificateAuthorityPage,
  });
