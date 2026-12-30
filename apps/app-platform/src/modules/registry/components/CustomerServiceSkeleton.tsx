import { DescriptionListSkeleton, PageSection, SkeletonGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The overview and the manifest of a customer service while the service is read.
 *
 * @returns The sections with placeholders for the values.
 */
export function CustomerServiceSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const t = useRegistryText();
  return (
    <SkeletonGroup label={i18n.t("common.loading")}>
      <PageSection title={t.fixed("overviewTitle")}>
        <DescriptionListSkeleton
          items={[
            { term: t.fixed("columnSlug"), shape: "code" },
            { term: t.fixed("proxyAddress"), shape: "code" },
            { term: t.fixed("url") },
            { term: t.fixed("columnStatus"), shape: "badge" },
            { term: t.fixed("registeredAt") },
            { term: t.fixed("changedAt") },
          ]}
        />
      </PageSection>
      <PageSection title={t.fixed("manifestTitle")} description={t.fixed("manifestDescription")}>
        <DescriptionListSkeleton
          items={[{ term: t.fixed("manifestState"), shape: "badge" }, { term: t.fixed("manifestFetchedAt") }]}
        />
      </PageSection>
    </SkeletonGroup>
  );
}
