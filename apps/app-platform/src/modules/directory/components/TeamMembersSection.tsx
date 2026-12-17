import { useTeamMembers } from "@fundusstack/platform-sdk/react";
import { Button, PageSection } from "@fundusstack/ui";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { AddTeamMembersDialog } from "./AddTeamMembersDialog.tsx";
import type { ITeamMembersSectionProps } from "../interfaces/ITeamMembersSectionProps.ts";
import { TeamMembersList } from "./TeamMembersList.tsx";

/**
 * The direct members of a team (users and service accounts), with the
 * actions to add and remove them. Members of subteams are not listed;
 * assignments with `includeSubteams` reach them.
 *
 * @param props The team and whether the viewer may change its members.
 * @returns The section.
 */
export function TeamMembersSection({ team, canManage }: ITeamMembersSectionProps): JSX.Element {
  const { i18n } = useHost();
  const [isAdding, setIsAdding] = useState(false);
  const members = useTeamMembers(team.id);
  const rows = members.data?.pages.flatMap((page) => page.items) ?? [];
  function handleAdd(): void {
    setIsAdding(true);
  }
  const addButton = canManage && (
    <Button onClick={handleAdd}>
      <Plus /> {i18n.t("orgAccess.members.add")}
    </Button>
  );
  return (
    <PageSection
      title={i18n.t("orgAccess.members.title")}
      description={i18n.t("orgAccess.members.description")}
      actions={addButton}
    >
      <TeamMembersList team={team} canManage={canManage} members={members} rows={rows} />
      <AddTeamMembersDialog team={team} members={rows} open={isAdding} onOpenChange={setIsAdding} />
    </PageSection>
  );
}
