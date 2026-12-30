import { Page, PageHeader, PageSection, Skeleton, SkeletonGroup } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { TeamMembersSkeleton } from "./TeamMembersSkeleton.tsx";
import { TeamRowsSkeleton } from "./TeamRowsSkeleton.tsx";

/**
 * The page of a team while the team is read.
 *
 * @returns The page with placeholders for the name, the subteams and the members.
 */
export function TeamSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  return (
    <Page aria-busy>
      <PageHeader
        back={{ label: t("teamsTitle"), link: <RouterLink to="/organization/teams" /> }}
        title={<Skeleton className="h-8 w-56" />}
      >
        <SkeletonGroup label={i18n.t("orgAccess.loading")}>
          <Skeleton className="-mt-1.5 h-4 w-96 max-w-full" />
        </SkeletonGroup>
      </PageHeader>
      <PageSection title={t.fixed("teamsSubteams")} description={t.fixed("teamsSubteamsDescription")}>
        <TeamRowsSkeleton kind="teams" count={2} isTopLevel />
      </PageSection>
      <TeamMembersSkeleton />
    </Page>
  );
}
