import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { ITeamCreationFieldsProps } from "../interfaces/ITeamCreationFieldsProps.ts";
import { InheritedRolesField } from "./InheritedRolesField.tsx";
import { TeamMembersField } from "./TeamMembersField.tsx";
import { TeamRolesField } from "./TeamRolesField.tsx";

/**
 * What only a new team has in its form: its first members and, for holders of `platform.manage_access`, its
 * roles. Other viewers see the roles it inherits.
 *
 * @param props The draft.
 * @returns The fields.
 */
export function TeamCreationFields({ draft }: ITeamCreationFieldsProps): JSX.Element {
  const t = useDirectoryText();
  const canManageAccess = useHolds(PLATFORM_PERMISSIONS.manageAccess);
  return (
    <>
      <TeamMembersField
        description={t.fixed("teamsFormMembersDescription")}
        values={draft.memberKeys}
        onValuesChange={draft.handleMembersChange}
      />
      {canManageAccess ? (
        <TeamRolesField
          parentId={draft.parentId}
          values={draft.roleIds}
          onValuesChange={draft.handleRolesChange}
        />
      ) : (
        <InheritedRolesField parentId={draft.parentId} />
      )}
    </>
  );
}
