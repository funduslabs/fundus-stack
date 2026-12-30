import { useContext } from "react";
import { CertificateAuthorityContext } from "../providers/CertificateAuthorityContext.ts";

/**
 * Opens the organization's certificate authority above whatever is shown, also above another dialog.
 *
 * @returns The function that opens it.
 */
export function useOpenCertificateAuthority(): () => void {
  return useContext(CertificateAuthorityContext);
}
