import { Badge, PageHeader } from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import type { ITeamHeaderProps } from "../interfaces/ITeamHeaderProps.ts";
import { TeamActions } from "./TeamActions.tsx";
import { TeamBreadcrumb } from "./TeamBreadcrumb.tsx";
import { teamPathOf } from "../services/teamPathOf.ts";
import { useTeamParent } from "../hooks/useTeamParent.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * A team's name and description, the way back to its parent or the teams,
 * and renaming and deleting it; a team a directory maintains says so.
 *
 * @param props The team, whether the viewer may change it, and how to rename it.
 * @returns The header.
 */
export function TeamHeader({ team, canManage, onEdit }: ITeamHeaderProps): JSX.Element {
  const t = useDirectoryText();
  const { resource } = team;
  const parent = useTeamParent(resource);
  const name = resource.attributes.name ?? resource.id;
  return (
    <PageHeader
      back={{
        label: parent?.name ?? t("teamsTitle"),
        link: <RouterLink to={parent === undefined ? "/organization/teams" : teamPathOf(parent.id)} />,
      }}
      breadcrumb={<TeamBreadcrumb name={name} parent={parent} />}
      title={name}
      description={resource.attributes.description ?? ""}
      actions={canManage && <TeamActions team={team} canManage={canManage} onEdit={onEdit} />}
    >
      {resource.attributes.managedBy != null && <Badge tone="info">{t("teamsManaged")}</Badge>}
    </PageHeader>
  );
}
