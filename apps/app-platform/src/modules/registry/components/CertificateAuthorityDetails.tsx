import { useCertificateAuthority } from "@fundusstack/platform-sdk/react";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { CertificateSection } from "./CertificateSection.tsx";
import { CertificateSkeleton } from "./CertificateSkeleton.tsx";
import { RegistryLoadFailed } from "./RegistryLoadFailed.tsx";

/**
 * Reads the certificate of the organization's authority once it is shown.
 *
 * @returns The certificate, its placeholders while it is read, or why it could not be.
 */
export function CertificateAuthorityDetails(): JSX.Element {
  const t = useRegistryText();
  const authority = useCertificateAuthority();
  if (authority.isError)
    return (
      <div className="pb-6">
        <RegistryLoadFailed
          title={t.fixed("authorityLoadFailed")}
          error={authority.error}
          onRetry={() => void authority.refetch()}
        />
      </div>
    );
  if (authority.data === undefined) return <CertificateSkeleton />;
  return <CertificateSection authority={authority.data} />;
}
