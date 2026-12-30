import {
  Page,
  PageHeader,
  PageSection,
  Skeleton,
  SkeletonGroup,
  SkeletonValue,
} from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { AssigneesSkeleton } from "./AssigneesSkeleton.tsx";
import { PermissionChecklistSkeleton } from "./PermissionChecklistSkeleton.tsx";

/**
 * The page of a role while the role is read.
 *
 * @returns The page with placeholders for the name, the permissions and the assignees.
 */
export function RoleSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  return (
    <Page aria-busy>
      <PageHeader
        back={{ label: i18n.t("orgAccess.roles.title"), link: <RouterLink to="/organization/roles" /> }}
        title={<Skeleton className="h-8 w-56" />}
      >
        <SkeletonGroup label={i18n.t("orgAccess.loading")} className="flex flex-col gap-3">
          <Skeleton className="-mt-1.5 h-4 w-96 max-w-full" />
          <SkeletonValue shape="badge" />
        </SkeletonGroup>
      </PageHeader>
      <PageSection title={t.fixed("rolesPermissions")}>
        <div className="flex flex-col gap-5">
          <Skeleton className="h-9 w-full" />
          <PermissionChecklistSkeleton />
        </div>
      </PageSection>
      <AssigneesSkeleton kind="roles" />
    </Page>
  );
}
