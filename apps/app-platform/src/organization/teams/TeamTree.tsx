import type { Team } from "@fundusstack/platform-sdk";
import { useTeams } from "@fundusstack/platform-sdk/react";
import { Badge, Button, IconButton, Link, Spinner } from "@fundusstack/ui";
import { Link as RouterLink } from "@tanstack/react-router";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useId, useState } from "react";
import { useHost } from "../../providers/HostProvider.tsx";

interface TeamListProps {
  readonly teams: readonly Team[];
  /** Accessible name of the list. */
  readonly label: string;
  /** Whether each team can show its subteams (not in search results, which are flat). */
  readonly expandable: boolean;
  readonly hasMore: boolean;
  readonly loadingMore: boolean;
  readonly onLoadMore: () => void;
}

/**
 * Teams as a nested list: each links to its page and, when `expandable`,
 * has a disclosure button that reads and shows its subteams.
 */
export function TeamList({ teams, label, expandable, hasMore, loadingMore, onLoadMore }: TeamListProps) {
  const { i18n } = useHost();
  return (
    <>
      <ul aria-label={label} className="flex flex-col gap-1">
        {teams.map((team) => (
          <TeamItem key={team.id} team={team} expandable={expandable} />
        ))}
      </ul>
      {hasMore && (
        <Button variant="ghost" className="mt-2" isLoading={loadingMore} onClick={onLoadMore}>
          {i18n.t("orgAccess.loadMore")}
        </Button>
      )}
    </>
  );
}

/** One team, with its subteams below it while open. */
function TeamItem({ team, expandable }: { readonly team: Team; readonly expandable: boolean }) {
  const { i18n } = useHost();
  const [open, setOpen] = useState(false);
  const subteamsId = useId();
  const name = team.name ?? team.id;
  return (
    <li data-team={team.id}>
      <div className="flex items-center gap-2 rounded-md px-1 py-1.5 hover:bg-hover">
        {expandable ? (
          <IconButton
            label={i18n.t(open ? "orgAccess.teams.hideSubteams" : "orgAccess.teams.showSubteams", { name })}
            icon={open ? <ChevronDown /> : <ChevronRight />}
            size="sm"
            aria-expanded={open}
            aria-controls={open ? subteamsId : undefined}
            onClick={() => setOpen(!open)}
          />
        ) : null}
        <span className="flex min-w-0 flex-col">
          <Link asChild>
            <RouterLink to={`/organization/teams/${encodeURIComponent(team.id)}`}>{name}</RouterLink>
          </Link>
          {team.description && <span className="truncate text-sm text-fg-muted">{team.description}</span>}
        </span>
        {team.managedBy != null && <Badge tone="info">{i18n.t("orgAccess.teams.managed")}</Badge>}
      </div>
      {open && (
        <div id={subteamsId} className="ms-5 border-s border-border ps-3">
          <Subteams team={team} />
        </div>
      )}
    </li>
  );
}

/** The subteams of a team, read when it is opened. */
function Subteams({ team }: { readonly team: Team }) {
  const { i18n } = useHost();
  const subteams = useTeams({ filter: { parent: [team.id] }, sort: "name" });
  if (subteams.isPending) return <Spinner label={i18n.t("orgAccess.loading")} />;
  const items = subteams.data?.pages.flatMap((page) => page.items) ?? [];
  if (items.length === 0) {
    return <p className="py-1.5 text-sm text-fg-muted">{i18n.t("orgAccess.teams.noSubteams")}</p>;
  }
  return (
    <TeamList
      teams={items}
      label={i18n.t("orgAccess.teams.subteamsOf", { name: team.name ?? team.id })}
      expandable
      hasMore={subteams.hasNextPage}
      loadingMore={subteams.isFetchingNextPage}
      onLoadMore={() => void subteams.fetchNextPage()}
    />
  );
}
