import {
  DescriptionListSkeleton,
  PageSection,
  Skeleton,
  SkeletonGroup,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The certificate of the organization's certificate authority while it is read.
 *
 * @returns The section with placeholders for the details and the certificate.
 */
export function CertificateSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const t = useRegistryText();
  return (
    <PageSection
      title={t.fixed("authorityCertificateTitle")}
      description={t.fixed("authorityCertificateDescription")}
      aria-busy
    >
      <SkeletonGroup label={i18n.t("common.loading")}>
        <DescriptionListSkeleton
          items={[
            { term: t.fixed("authoritySubject") },
            { term: t.fixed("authorityFingerprint"), shape: "code" },
            { term: t.fixed("authorityValidFrom") },
            { term: t.fixed("authorityValidUntil") },
          ]}
        />
        <Skeleton className="mt-4 h-64 w-full rounded-lg" />
      </SkeletonGroup>
    </PageSection>
  );
}
