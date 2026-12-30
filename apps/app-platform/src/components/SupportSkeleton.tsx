import { Page, PageHeader, Skeleton, SkeletonGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";

/**
 * The help page while the module that provides the help loads: its title and the placeholder of a form.
 *
 * @returns The page.
 */
export function SupportSkeleton(): JSX.Element {
  const { i18n } = useHost();
  return (
    <Page aria-busy>
      <PageHeader title={i18n.fixed("support.title")} />
      <SkeletonGroup label={i18n.t("common.loading")} className="flex max-w-2xl flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="h-9 w-28" />
      </SkeletonGroup>
    </Page>
  );
}
