import { type JSX, useCallback, useState } from "react";
import { CertificateAuthorityContext } from "../../../providers/CertificateAuthorityContext.ts";
import { CertificateAuthorityDialog } from "../components/CertificateAuthorityDialog.tsx";
import type { ICertificateAuthorityProviderProps } from "../interfaces/ICertificateAuthorityProviderProps.ts";

/**
 * Holds the one dialog with the organization's certificate authority, which
 * any page or form below it opens with `useOpenCertificateAuthority`.
 *
 * @param props What can open it.
 * @returns The children and the dialog.
 */
export function CertificateAuthorityProvider({ children }: ICertificateAuthorityProviderProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const handleOpen = useCallback(() => setIsOpen(true), []);
  return (
    <CertificateAuthorityContext value={handleOpen}>
      {children}
      <CertificateAuthorityDialog open={isOpen} onOpenChange={setIsOpen} />
    </CertificateAuthorityContext>
  );
}
