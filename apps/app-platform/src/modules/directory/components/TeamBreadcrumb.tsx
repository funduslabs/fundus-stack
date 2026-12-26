import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@fundusstack/module-sdk/components";
import { Link as RouterLink } from "@tanstack/react-router";
import type { JSX } from "react";
import type { ITeamBreadcrumbProps } from "../interfaces/ITeamBreadcrumbProps.ts";
import { teamPathOf } from "../services/teamPathOf.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The way from the teams, through the team's parent, to the team.
 *
 * @param props The team's name and its parent.
 * @returns The breadcrumb.
 */
export function TeamBreadcrumb({ name, parent }: ITeamBreadcrumbProps): JSX.Element {
  const t = useDirectoryText();
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <RouterLink to="/organization/teams">{t("teamsTitle")}</RouterLink>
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
