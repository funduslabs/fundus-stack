import { createContext } from "react";

/** Opens the dialog with the organization's certificate authority; `CertificateAuthorityProvider` provides it. */
export const CertificateAuthorityContext = createContext<() => void>(() => {});
