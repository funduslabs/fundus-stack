import { Button, PageSection } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import type { JSX } from "react";
import type { ITeamSubteamsSectionProps } from "../interfaces/ITeamSubteamsSectionProps.ts";
import { TeamSubteams } from "./TeamSubteams.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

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
  const t = useDirectoryText();
  const createButton = canManage && (
    <Button onClick={onCreateSubteam}>
      <Plus /> {t("teamsCreateSubteam")}
    </Button>
  );
  return (
    <PageSection
      title={t("teamsSubteams")}
      description={t("teamsSubteamsDescription")}
      actions={createButton}
    >
      <TeamSubteams team={team} />
    </PageSection>
  );
}
