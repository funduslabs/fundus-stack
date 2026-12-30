import { Page, PageHeader, PageSection, Skeleton, SkeletonGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useTenancyText } from "../hooks/useTenancyText.ts";

const SECTIONS = ["first", "second"] as const;

/**
 * Product Settings while the product whose settings the address names loads.
 *
 * @returns The page with placeholders for the sections.
 */
export function ProductSettingsSkeleton(): JSX.Element {
  const t = useTenancyText();
  return (
    <Page aria-busy>
      <PageHeader
        title={t.fixed("productSettingsTitle")}
        description={t.fixed("productSettingsDescription")}
      />
      <SkeletonGroup label={t("productSettingsLoading")}>
        {SECTIONS.map((section) => (
          <PageSection key={section} layout="split" title={<Skeleton className="h-5 w-36" />}>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-3.5 w-72 max-w-full" />
            </div>
          </PageSection>
        ))}
      </SkeletonGroup>
    </Page>
  );
}
