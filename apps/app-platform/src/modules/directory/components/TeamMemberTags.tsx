import { useRoles } from "@fundusstack/platform-sdk/react";
import type { JSX } from "react";
import { PermissionOverview } from "../../../components/PermissionOverview.tsx";
import { PermissionTag } from "../../../components/PermissionTag.tsx";
import { useAllItems } from "../../../hooks/useAllItems.ts";
import { useAllPermissions } from "../../../hooks/useAllPermissions.ts";
import { heldPermissionsOf } from "../../../services/heldPermissionsOf.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { ITeamMemberTagsProps } from "../interfaces/ITeamMemberTagsProps.ts";
import { memberPermissionsOf } from "../services/memberPermissionsOf.ts";
import { MemberRoleEntries } from "./MemberRoleEntries.tsx";
import { TeamCountTag } from "./TeamCountTag.tsx";

/**
 * How many roles and permissions a member of a team has, directly and by all its teams, as tags that open a panel
 * with them.
 *
 * @param props The roles and permissions of the member.
 * @returns The tags, on wide screens, once the roles are read.
 */
export function TeamMemberTags({ access }: ITeamMemberTagsProps): JSX.Element | null {
  const t = useDirectoryText();
  const catalogue = useAllPermissions().data;
  const query = useRoles({ sort: "name", pageSize: 200 });
  const roles = useAllItems(query);
  if (query.isPending || query.hasNextPage) return null;
  const permissionIds = memberPermissionsOf(access, roles);
  const count = permissionIds.length;
  return (
    <span className="hidden shrink-0 items-center gap-1.5 md:flex">
      <TeamCountTag
        navigationId="roles"
        count={access.roles.length}
        label={t("teamsRolesCount", { count: access.roles.length })}
      >
        <MemberRoleEntries roles={access.roles} />
      </TeamCountTag>
      {count > 0 && (
        <span className="relative z-1">
          <PermissionTag count={count} isEvery={catalogue !== undefined && count >= catalogue.length}>
            <PermissionOverview permissions={heldPermissionsOf(permissionIds, catalogue)} />
          </PermissionTag>
        </span>
      )}
    </span>
  );
}
