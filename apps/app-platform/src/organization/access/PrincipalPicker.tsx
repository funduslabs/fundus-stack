import type { PlatformPage } from "@fundusstack/platform-sdk";
import { useServiceAccounts, useTeams, useUsers } from "@fundusstack/platform-sdk/react";
import {
  Button,
  Checkbox,
  Field,
  Fieldset,
  Input,
  SegmentedControl,
  SegmentedControlItem,
  Spinner,
} from "@fundusstack/ui";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useDeferredValue, useState } from "react";
import { useHost } from "../../hooks/useHost.ts";
import type { IPrincipalReference } from "../../interfaces/IPrincipalReference.ts";
import { InlineReadError } from "../../components/InlineReadError.tsx";

/** A principal the picker lists. */
interface Candidate extends IPrincipalReference {
  readonly name: string;
  readonly detail: string;
}

/** The key of a principal in a selection. */
export function principalKey(principal: IPrincipalReference): string {
  return `${principal.type}:${principal.id}`;
}

interface PrincipalPickerProps {
  /** The kinds of principals to choose from, in this order. */
  readonly types: readonly IPrincipalReference["type"][];
  readonly selected: ReadonlyMap<string, IPrincipalReference>;
  readonly onSelectedChange: (selected: Map<string, IPrincipalReference>) => void;
  /** Principals that cannot be chosen (members or assignees already), by `principalKey`. */
  readonly excluded?: ReadonlySet<string> | undefined;
}

/** The fewest characters `filter[search]` accepts. */
const MIN_SEARCH = 2;

/**
 * Chooses users, teams or service accounts of the organisation: one kind
 * at a time, searched by name, with checkboxes. The choice survives
 * switching the kind and the search.
 */
export function PrincipalPicker({ types, selected, onSelectedChange, excluded }: PrincipalPickerProps) {
  const { i18n } = useHost();
  const [type, setType] = useState(types[0] ?? "users");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search.trim());
  const filterSearch = deferredSearch.length >= MIN_SEARCH ? { search: deferredSearch } : {};
  return (
    <div className="flex flex-col gap-4">
      {types.length > 1 && (
        <SegmentedControl
          aria-label={i18n.t("orgAccess.picker.kind")}
          value={type}
          onValueChange={(value) => setType(value as IPrincipalReference["type"])}
        >
          {types.map((candidate) => (
            <SegmentedControlItem key={candidate} value={candidate}>
              {i18n.t(`orgAccess.picker.${candidate}`)}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      )}
      <Field label={i18n.t("orgAccess.picker.search")} description={i18n.t("orgAccess.picker.searchHint")}>
        <Input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
      </Field>
      {type === "users" && (
        <UserCandidates search={filterSearch} {...{ selected, onSelectedChange, excluded }} />
      )}
      {type === "teams" && (
        <TeamCandidates search={filterSearch} {...{ selected, onSelectedChange, excluded }} />
      )}
      {type === "service-accounts" && (
        <ServiceAccountCandidates search={filterSearch} {...{ selected, onSelectedChange, excluded }} />
      )}
    </div>
  );
}

/** What the lists of one kind get. */
interface CandidatesProps extends Pick<PrincipalPickerProps, "selected" | "onSelectedChange" | "excluded"> {
  readonly search: { readonly search?: string };
}

/** Active users by display name, with their email address. */
function UserCandidates({ search, ...props }: CandidatesProps) {
  const users = useUsers({ filter: { status: ["active"], ...search }, sort: "displayName" });
  return (
    <CandidateList
      query={users}
      toCandidate={(user) => ({
        type: "users",
        id: user.id,
        name: user.displayName ?? user.email ?? user.id,
        detail: user.email ?? "",
      })}
      {...props}
    />
  );
}

/** Teams by name. */
function TeamCandidates({ search, ...props }: CandidatesProps) {
  const teams = useTeams({ filter: search, sort: "name" });
  return (
    <CandidateList
      query={teams}
      toCandidate={(team) => ({
        type: "teams",
        id: team.id,
        name: team.name ?? team.id,
        detail: team.description ?? "",
      })}
      {...props}
    />
  );
}

/** Active service accounts by name. */
function ServiceAccountCandidates({ search, ...props }: CandidatesProps) {
  const accounts = useServiceAccounts({ filter: { status: ["active"], ...search }, sort: "name" });
  return (
    <CandidateList
      query={accounts}
      toCandidate={(account) => ({
        type: "service-accounts",
        id: account.id,
        name: account.name ?? account.id,
        detail: account.description ?? "",
      })}
      {...props}
    />
  );
}

interface CandidateListProps<TItem> extends Omit<CandidatesProps, "search"> {
  readonly query: UseInfiniteQueryResult<InfiniteData<PlatformPage<TItem>, string | undefined>>;
  readonly toCandidate: (item: TItem) => Candidate;
}

/** The candidates of one list as checkboxes, page by page. */
function CandidateList<TItem>({
  query,
  toCandidate,
  selected,
  onSelectedChange,
  excluded,
}: CandidateListProps<TItem>) {
  const { i18n } = useHost();
  if (query.isError) return <InlineReadError error={query.error} onRetry={() => void query.refetch()} />;
  if (query.data === undefined) return <Spinner label={i18n.t("orgAccess.loading")} />;
  const candidates = query.data.pages.flatMap((page) => page.items.map(toCandidate));
  if (candidates.length === 0)
    return <p className="text-base text-fg-muted">{i18n.t("orgAccess.picker.none")}</p>;
  return (
    <Fieldset legend={<span className="sr-only">{i18n.t("orgAccess.picker.results")}</span>}>
      <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto">
        {candidates.map((candidate) => {
          const key = principalKey(candidate);
          const isExcluded = excluded?.has(key) === true;
          return (
            <li key={key}>
              <Field
                orientation="horizontal"
                label={candidate.name}
                description={candidate.detail}
                disabled={isExcluded}
              >
                <Checkbox
                  checked={isExcluded || selected.has(key)}
                  onCheckedChange={(checked) => {
                    const next = new Map(selected);
                    if (checked === true) next.set(key, { type: candidate.type, id: candidate.id });
                    else next.delete(key);
                    onSelectedChange(next);
                  }}
                />
              </Field>
            </li>
          );
        })}
      </ul>
      {query.hasNextPage && (
        <Button
          type="button"
          variant="ghost"
          isLoading={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
        >
          {i18n.t("orgAccess.loadMore")}
        </Button>
      )}
    </Fieldset>
  );
}
