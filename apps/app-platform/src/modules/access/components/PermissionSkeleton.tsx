import {
  DescriptionListSkeleton,
  Page,
  PageHeader,
  PageSection,
  Skeleton,
  SkeletonGroup,
} from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../../hooks/useCan.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { AssigneesSkeleton } from "./AssigneesSkeleton.tsx";

/**
 * The page of a permission while the permission is read.
 *
 * @returns The page with placeholders for the name, the details and the assignees.
 */
export function PermissionSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  const can = useCan();
  const title = i18n.t("orgAccess.permissions.title");
  return (
    <Page aria-busy>
      <PageHeader
        back={{ label: title, link: <RouterLink to="/organization/permissions" /> }}
        title={<Skeleton className="h-8 w-56" />}
      >
        <SkeletonGroup label={i18n.t("orgAccess.loading")}>
          <Skeleton className="-mt-1.5 h-4 w-96 max-w-full" />
        </SkeletonGroup>
      </PageHeader>
      <PageSection title={t.fixed("permissionsDetails")}>
        <DescriptionListSkeleton
          items={[{ term: t.fixed("id"), shape: "code" }, { term: t.fixed("permissionsNamespace") }]}
        />
      </PageSection>
      {can(PLATFORM_PERMISSIONS.viewAccess) && <AssigneesSkeleton kind="permissions" />}
    </Page>
  );
}
