import { Button, Fieldset, Spinner } from "@fundusstack/ui";
import type { JSX } from "react";
import { InlineReadError } from "./InlineReadError.tsx";
import { useHost } from "../hooks/useHost.ts";
import type { IPrincipalCandidateListProps } from "../interfaces/IPrincipalCandidateListProps.ts";
import { PrincipalCandidateItem } from "./PrincipalCandidateItem.tsx";
import { principalKey } from "../services/principalKey.ts";

/**
 * The candidates of one kind as checkboxes, page by page.
 *
 * @param props The query, how to read a candidate, and the choice.
 * @returns The list, or why it could not be read.
 */
export function PrincipalCandidateList<TItem>({
  query,
  getCandidate,
  ...choice
}: IPrincipalCandidateListProps<TItem>): JSX.Element {
  const { i18n } = useHost();
  function handleRetry(): void {
    void query.refetch();
  }
  function handleMore(): void {
    void query.fetchNextPage();
  }
  if (query.isError) return <InlineReadError error={query.error} onRetry={handleRetry} />;
  if (query.data === undefined) return <Spinner label={i18n.t("orgAccess.loading")} />;
  const candidates = query.data.pages.flatMap((page) => page.items.map(getCandidate));
  if (candidates.length === 0)
    return <p className="text-base text-fg-muted">{i18n.t("orgAccess.picker.none")}</p>;
  return (
    <Fieldset legend={<span className="sr-only">{i18n.t("orgAccess.picker.results")}</span>}>
      <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto">
        {candidates.map((candidate) => (
          <PrincipalCandidateItem key={principalKey(candidate)} candidate={candidate} {...choice} />
        ))}
      </ul>
      {query.hasNextPage && (
        <Button type="button" variant="ghost" isLoading={query.isFetchingNextPage} onClick={handleMore}>
          {i18n.t("orgAccess.loadMore")}
        </Button>
      )}
    </Fieldset>
  );
}
