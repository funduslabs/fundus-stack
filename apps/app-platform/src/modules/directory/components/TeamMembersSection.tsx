import { useTeamMembers } from "@fundusstack/platform-sdk/react";
import { Button, PageSection } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { AddTeamMembersDialog } from "./AddTeamMembersDialog.tsx";
import type { ITeamMembersSectionProps } from "../interfaces/ITeamMembersSectionProps.ts";
import { TeamMembersList } from "./TeamMembersList.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The direct members of a team (users and service accounts), with the
 * actions to add and remove them. Members of subteams are not listed;
 * assignments with `shouldIncludeSubteams` reach them.
 *
 * @param props The team and whether the viewer may change its members.
 * @returns The section.
 */
export function TeamMembersSection({ team, canManage }: ITeamMembersSectionProps): JSX.Element {
  const t = useDirectoryText();
  const [isAdding, setIsAdding] = useState(false);
  const members = useTeamMembers(team.id);
  const rows = members.data?.pages.flatMap((page) => page.items) ?? [];
  function handleAdd(): void {
    setIsAdding(true);
  }
  const addButton = canManage && (
    <Button onClick={handleAdd}>
      <Plus /> {t.fixed("membersAdd")}
    </Button>
  );
  return (
    <PageSection
      title={t.fixed("membersTitle")}
      description={t.fixed("membersDescription")}
      actions={addButton}
    >
      <TeamMembersList team={team} canManage={canManage} members={members} rows={rows} />
      <AddTeamMembersDialog team={team} members={rows} open={isAdding} onOpenChange={setIsAdding} />
    </PageSection>
  );
}
