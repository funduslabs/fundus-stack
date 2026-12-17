import { Spinner } from "@fundusstack/ui";
import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { ReadFailure } from "../../../components/ReadFailure.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { useOrganizationResource } from "../../../hooks/useOrganizationResource.ts";
import type { ITeamAttributes } from "../interfaces/ITeamAttributes.ts";
import { TeamDetails } from "./TeamDetails.tsx";

/**
 * A team: its name and description, its subteams, its direct members and
 * the roles and permissions given to it. Holders of
 * `platform.manage_teams` rename and delete it and change its members and
 * subteams; holders of `platform.view_access` see its access and of
 * `platform.manage_access` change it.
 *
 * @returns The page.
 */
export function TeamPage(): JSX.Element {
  const { i18n } = useHost();
  const { teamId = "" } = useParams({ strict: false });
  const team = useOrganizationResource<ITeamAttributes>(`/teams/${encodeURIComponent(teamId)}`);
  if (team.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  if (team.data === undefined) return <ReadFailure error={team.error} />;
  return <TeamDetails team={team.data} />;
}
