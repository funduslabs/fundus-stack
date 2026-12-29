import { NEVER_RECORDED_PAGE } from "@fundusstack/module-sdk";
import { createRoute } from "@tanstack/react-router";
import { CERTIFICATE_AUTHORITY_PATH } from "../constants/CERTIFICATE_AUTHORITY_PATH.ts";
import { CertificateAuthorityPage } from "../modules/registry/components/CertificateAuthorityPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's certificate authority, `/organization/certificate-authority`. */
export const certificateAuthorityRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: CERTIFICATE_AUTHORITY_PATH,
  component: CertificateAuthorityPage,
  staticData: NEVER_RECORDED_PAGE,
});
