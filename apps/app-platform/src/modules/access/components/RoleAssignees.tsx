import { Tooltip } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import type { IRoleAssigneesProps } from "../interfaces/IRoleAssigneesProps.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import { AssigneeBadge } from "./AssigneeBadge.tsx";
import { RoleAssigneeTag } from "./RoleAssigneeTag.tsx";

/**
 * How many users, teams and service accounts hold a role directly, one tag
 * for each kind that does. Every user holds the built-in `member`, so its
 * tag only says so.
 *
 * @param props The role, as the list of roles reads it.
 * @returns The content of the cell.
 */
export function RoleAssignees({ role }: IRoleAssigneesProps): JSX.Element {
  const t = useAccessText();
  if (role.builtIn === "member") {
    const everyone = t("rolesAssigneesTooltip", { assignees: t("rolesAssigneesAllUsers") });
    return (
      <Tooltip content={everyone}>
        <span className="flex w-fit">
          <AssigneeBadge type="users">{t.fixed("rolesAssigneesAll")}</AssigneeBadge>
          <span className="sr-only">{everyone}</span>
        </span>
      </Tooltip>
    );
  }
  const { users = 0, teams = 0, serviceAccounts = 0 } = role.assigneeCounts ?? {};
  const kinds = [
    { type: "users", count: users, label: t("rolesAssigneesUsers", { count: users }) },
    { type: "teams", count: teams, label: t("rolesAssigneesTeams", { count: teams }) },
    {
      type: "service-accounts",
      count: serviceAccounts,
      label: t("rolesAssigneesServiceAccounts", { count: serviceAccounts }),
    },
  ] as const;
  const held = kinds.filter((kind) => kind.count > 0);
  if (held.length === 0)
    return <span className="whitespace-nowrap text-fg-muted">{t.fixed("rolesAssigneesNone")}</span>;
  return (
    <span className="flex flex-wrap gap-1.5">
      {held.map((kind) => (
        <RoleAssigneeTag key={kind.type} roleId={role.id} {...kind} />
      ))}
    </span>
  );
}
