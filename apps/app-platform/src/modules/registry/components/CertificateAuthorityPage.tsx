import { useCertificateAuthority } from "@fundusstack/platform-sdk/react";
import { Alert, Button, Page, PageHeader, Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { errorText } from "../../../services/errorText.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import { CertificateSection } from "./CertificateSection.tsx";
import { TrustSection } from "./TrustSection.tsx";

/**
 * The organization's certificate authority (`/organization/certificate-authority`):
 * what the servers of its customer services and customer modules trust, and
 * the certificate to copy or download. The platform never shows its key.
 *
 * @returns The page.
 */
export function CertificateAuthorityPage(): JSX.Element {
  const t = useRegistryText();
  const { i18n } = useHost();
  const authority = useCertificateAuthority();
  return (
    <Page>
      <PageHeader title={t.fixed("authorityPageTitle")} description={t.fixed("authorityPageDescription")} />
      <TrustSection />
      {authority.isError ? (
        <Alert
          tone="danger"
          title={t.fixed("authorityLoadFailed")}
          actions={
            <Button size="sm" onClick={() => void authority.refetch()}>
              {t.fixed("retry")}
            </Button>
          }
        >
          {errorText(i18n, authority.error)}
        </Alert>
      ) : authority.data === undefined ? (
        <Skeleton className="h-64 w-full" aria-busy />
      ) : (
        <CertificateSection authority={authority.data} />
      )}
    </Page>
  );
}
