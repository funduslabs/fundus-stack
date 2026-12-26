import { Spinner } from "@fundusstack/module-sdk/components";
import { useParams } from "@tanstack/react-router";
import type { JSX } from "react";
import { ReadFailure } from "../../../components/ReadFailure.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { useTeamResource } from "../hooks/useTeamResource.ts";
import type { ITeamReference } from "../interfaces/ITeamReference.ts";
import type { IAccessSlotProps } from "../interfaces/IAccessSlotProps.ts";
import { TeamDetails } from "./TeamDetails.tsx";

/**
 * A team: its name and description, its subteams, its direct members and
 * the roles and permissions given to it. Holders of
 * `platform.manage_teams` rename and delete it and change its members and
 * subteams; holders of `platform.view_access` see its access and of
 * `platform.manage_access` change it.
 *
 * @param props The access given to the team, from the access screens.
 * @returns The page.
 */
export function TeamPage({ getAccessSection }: IAccessSlotProps<ITeamReference>): JSX.Element {
  const { i18n } = useHost();
  const { teamId = "" } = useParams({ strict: false });
  const team = useTeamResource(teamId);
  if (team.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  if (team.data === undefined) return <ReadFailure error={team.error} />;
  return <TeamDetails team={team.data} getAccessSection={getAccessSection} />;
}
