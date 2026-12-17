import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@fundusstack/ui";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ITeamBreadcrumbProps } from "../interfaces/ITeamBreadcrumbProps.ts";
import { teamPathOf } from "../services/teamPathOf.ts";

/**
 * The way from the teams, through the team's parent, to the team.
 *
 * @param props The team's name and its parent.
 * @returns The breadcrumb.
 */
export function TeamBreadcrumb({ name, parent }: ITeamBreadcrumbProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <RouterLink to="/organization/teams">{i18n.t("orgAccess.teams.title")}</RouterLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {parent !== undefined && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <RouterLink to={teamPathOf(parent.id)}>{parent.name}</RouterLink>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </>
        )}
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{name}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
