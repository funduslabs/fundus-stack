import { useRequestedAction } from "@fundusstack/module-sdk";
import { useTeams } from "@fundusstack/platform-sdk/react";
import { Button, EmptyState, Field, Input, Page, PageHeader, Spinner } from "@fundusstack/ui";
import { Plus, Users } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import { PLATFORM_PERMISSIONS } from "../../constants/PLATFORM_PERMISSIONS.ts";
import { useCan } from "../../hooks/useCan.ts";
import { TeamFormDialog } from "./TeamFormDialog.tsx";
import { TeamList } from "./TeamTree.tsx";

/** The fewest characters `filter[search]` accepts. */
const MIN_SEARCH = 2;

/**
 * The teams of the organisation as a tree: top-level teams, each with its
 * subteams on demand; a search lists matching teams at any depth. Holders
 * of `platform.manage_teams` create top-level teams here, also with the
 * command menu (`?action=create`).
 */
export function TeamsPage() {
  const { i18n } = useHost();
  const can = useCan();
  const [creating, setCreating] = useState(false);
  useRequestedAction("create", () => setCreating(can(PLATFORM_PERMISSIONS.manageTeams)));
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search.trim());
  const searching = deferredSearch.length >= MIN_SEARCH;
  const teams = useTeams(
    searching
      ? { filter: { search: deferredSearch }, sort: "name" }
      : { filter: { parent: [null] }, sort: "name" },
  );
  const items = teams.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <Page>
      <PageHeader
        title={i18n.t("orgAccess.teams.title")}
        actions={
          can(PLATFORM_PERMISSIONS.manageTeams) && (
            <Button variant="primary" onClick={() => setCreating(true)}>
              <Plus /> {i18n.t("orgAccess.teams.create")}
            </Button>
          )
        }
      />
      <Field label={i18n.t("orgAccess.teams.search")} isLabelHidden className="mb-6 max-w-sm">
        <Input
          type="search"
          placeholder={i18n.t("orgAccess.teams.search")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </Field>
      {teams.isPending ? (
        <Spinner label={i18n.t("orgAccess.loading")} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Users />}
          title={i18n.t(searching ? "orgAccess.teams.noMatch" : "orgAccess.teams.empty")}
          description={i18n.t(
            searching ? "orgAccess.teams.noMatchDescription" : "orgAccess.teams.emptyDescription",
          )}
        />
      ) : (
        <TeamList
          teams={items}
          label={i18n.t("orgAccess.teams.title")}
          expandable={!searching}
          hasMore={teams.hasNextPage}
          loadingMore={teams.isFetchingNextPage}
          onLoadMore={() => void teams.fetchNextPage()}
        />
      )}
      <TeamFormDialog mode="create" open={creating} onOpenChange={setCreating} />
    </Page>
  );
}
