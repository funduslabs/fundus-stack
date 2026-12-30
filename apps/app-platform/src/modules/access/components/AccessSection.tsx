import { PageSection } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../../hooks/useCan.ts";
import { AccessTable } from "./AccessTable.tsx";
import type { IAccessSectionProps } from "../interfaces/IAccessSectionProps.ts";
import { useAccessRows } from "../hooks/useAccessRows.ts";
import { useAccessText } from "../hooks/useAccessText.ts";

/**
 * The roles and permissions given to a user, team or service account
 * directly (not through its teams), with the actions to give more and take
 * them back for holders of `platform.manage_access`. Needs
 * `platform.view_access` to read; the page leaves it out without it.
 *
 * @param props The subject and its name.
 * @returns The section, with the roles above the permissions.
 */
export function AccessSection({ subject, subjectName }: IAccessSectionProps): JSX.Element {
  const can = useCan();
  const t = useAccessText();
  const access = useAccessRows(subject);
  const canManage = can(PLATFORM_PERMISSIONS.manageAccess);
  return (
    <PageSection title={t.fixed("grantsTitle")} description={t.fixed("grantsDescription")}>
      <div className="flex flex-col gap-6">
        <AccessTable
          kind="roles"
          subject={subject}
          subjectName={subjectName}
          access={access.roles}
          canManage={canManage}
        />
        <AccessTable
          kind="permissions"
          subject={subject}
          subjectName={subjectName}
          access={access.permissions}
          canManage={canManage}
        />
      </div>
    </PageSection>
  );
}
