import { useRequestedAction } from "@fundusstack/module-sdk";
import { Button, Field, Input, Page, PageHeader } from "@fundusstack/ui";
import { Plus } from "lucide-react";
import { type ChangeEvent, type JSX, useState } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { TeamFormDialog } from "./TeamFormDialog.tsx";
import { TeamsResults } from "./TeamsResults.tsx";

/**
 * The teams of the organisation as a tree: top-level teams, each with its
 * subteams on demand; a search lists matching teams at any depth. Holders
 * of `platform.manage_teams` create top-level teams here, also with the
 * command menu (`?action=create`).
 *
 * @returns The page.
 */
export function TeamsPage(): JSX.Element {
  const { i18n } = useHost();
  const canManage = useHolds(PLATFORM_PERMISSIONS.manageTeams);
  const [isCreating, setIsCreating] = useState(false);
  useRequestedAction("create", () => setIsCreating(canManage));
  const [search, setSearch] = useState("");
  function handleCreate(): void {
    setIsCreating(true);
  }
  function handleSearchChange(event: ChangeEvent<HTMLInputElement>): void {
    setSearch(event.target.value);
  }
  const createButton = canManage && (
    <Button variant="primary" onClick={handleCreate}>
      <Plus /> {i18n.t("orgAccess.teams.create")}
    </Button>
  );
  return (
    <Page>
      <PageHeader title={i18n.t("orgAccess.teams.title")} actions={createButton} />
      <Field label={i18n.t("orgAccess.teams.search")} isLabelHidden className="mb-6 max-w-sm">
        <Input
          type="search"
          placeholder={i18n.t("orgAccess.teams.search")}
          value={search}
          onChange={handleSearchChange}
        />
      </Field>
      <TeamsResults search={search} />
      <TeamFormDialog mode="create" open={isCreating} onOpenChange={setIsCreating} />
    </Page>
  );
}
