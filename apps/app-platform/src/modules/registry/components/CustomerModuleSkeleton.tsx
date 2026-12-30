import { DescriptionListSkeleton, PageSection, SkeletonGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

/**
 * The overview of a customer module while the module is read.
 *
 * @returns The section with placeholders for the values.
 */
export function CustomerModuleSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const t = useRegistryText();
  return (
    <SkeletonGroup label={i18n.t("common.loading")}>
      <PageSection title={t.fixed("overviewTitle")}>
        <DescriptionListSkeleton
          items={[
            { term: t.fixed("columnSlug"), shape: "code" },
            { term: t.fixed("modulesAddress"), shape: "code" },
            { term: t.fixed("url") },
            { term: t.fixed("modulesDescriptionLabel") },
            { term: t.fixed("columnStatus"), shape: "badge" },
            { term: t.fixed("registeredAt") },
            { term: t.fixed("changedAt") },
          ]}
        />
      </PageSection>
    </SkeletonGroup>
  );
}
