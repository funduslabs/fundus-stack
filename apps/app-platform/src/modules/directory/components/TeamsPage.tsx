import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, PageHeader } from "@fundusstack/module-sdk/components";
import { Plus } from "lucide-react";
import { type JSX, useState } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useStoredFlag } from "../../../hooks/useStoredFlag.ts";
import type { IAccessSlotProps } from "../interfaces/IAccessSlotProps.ts";
import type { ITeamReference } from "../interfaces/ITeamReference.ts";
import { PrincipalDrawerPage } from "./PrincipalDrawerPage.tsx";
import { TeamFormDialog } from "./TeamFormDialog.tsx";
import { TeamsResults } from "./TeamsResults.tsx";
import { TeamsToolbar } from "./TeamsToolbar.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The teams of the organisation as a tree: top-level teams, each with its
 * subteams on demand, and its members once they are switched on; a search lists matching teams at any depth. Holders
 * of `platform.manage_teams` create top-level teams here, also with the
 * command menu (`?action=create`).
 *
 * @param props The access given to a team, from the access screens, for the drawer.
 * @returns The page.
 */
export function TeamsPage({ getAccessSection }: IAccessSlotProps<ITeamReference>): JSX.Element {
  const t = useDirectoryText();
  const canManage = useHolds(PLATFORM_PERMISSIONS.manageTeams);
  const [isCreating, setIsCreating] = useState(false);
  useRequestedAction("create", () => setIsCreating(canManage));
  const [search, setSearch] = useState("");
  const [shouldShowMembers, setShouldShowMembers] = useStoredFlag("teams.showMembers");
  function handleCreate(): void {
    setIsCreating(true);
  }
  const createButton = canManage && (
    <Button variant="primary" onClick={handleCreate}>
      <Plus /> {t.fixed("teamsCreate")}
    </Button>
  );
  return (
    <PrincipalDrawerPage getAccessSection={getAccessSection}>
      <PageHeader title={t.fixed("teamsTitle")} actions={createButton} />
      <TeamsToolbar
        search={search}
        onSearchChange={setSearch}
        shouldShowMembers={shouldShowMembers}
        onShouldShowMembersChange={setShouldShowMembers}
      />
      <TeamsResults search={search} shouldShowMembers={shouldShowMembers} />
      <TeamFormDialog mode="create" open={isCreating} onOpenChange={setIsCreating} />
    </PrincipalDrawerPage>
  );
}
