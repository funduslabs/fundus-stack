import {
  DescriptionListSkeleton,
  PageSection,
  Skeleton,
  SkeletonGroup,
} from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The `UserSections` while the user is read: the profile and the break-glass switch.
 *
 * @returns The sections with placeholders for the values.
 */
export function UserSectionsSkeleton(): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  return (
    <SkeletonGroup label={i18n.t("common.loading")}>
      <PageSection title={t.fixed("userProfile")}>
        <DescriptionListSkeleton
          items={[
            { term: t.fixed("usersStatus"), shape: "badge" },
            { term: t.fixed("invitationsEmail") },
            { term: t.fixed("userLocale") },
            { term: t.fixed("usersMfa") },
            { term: t.fixed("usersLastSignIn") },
            { term: t.fixed("userCreatedAt") },
            { term: t.fixed("userId"), shape: "code" },
          ]}
        />
      </PageSection>
      <PageSection title={t.fixed("userBreakGlassTitle")}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-base text-fg">{t.fixed("userBreakGlassLabel")}</span>
            <p className="text-sm text-fg-muted">{t.fixed("userBreakGlassDescription")}</p>
          </div>
          <Skeleton className="h-5 w-9 shrink-0 rounded-full" />
        </div>
      </PageSection>
    </SkeletonGroup>
  );
}
