import { Button, PageSection } from "@fundusstack/ui";
import { Plus } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ITeamSubteamsSectionProps } from "../interfaces/ITeamSubteamsSectionProps.ts";
import { TeamSubteams } from "./TeamSubteams.tsx";

/**
 * The subteams of a team, and creating one.
 *
 * @param props The team, whether the viewer may create subteams, and how.
 * @returns The section.
 */
export function TeamSubteamsSection({
  team,
  canManage,
  onCreateSubteam,
}: ITeamSubteamsSectionProps): JSX.Element {
  const { i18n } = useHost();
  const createButton = canManage && (
    <Button onClick={onCreateSubteam}>
      <Plus /> {i18n.t("orgAccess.teams.createSubteam")}
    </Button>
  );
  return (
    <PageSection
      title={i18n.t("orgAccess.teams.subteams")}
      description={i18n.t("orgAccess.teams.subteamsDescription")}
      actions={createButton}
    >
      <TeamSubteams team={team} />
    </PageSection>
  );
}
