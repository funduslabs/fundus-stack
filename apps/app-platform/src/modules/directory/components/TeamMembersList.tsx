import { Button, DataTable } from "@fundusstack/ui";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { usePrincipalNames } from "../../../hooks/usePrincipalNames.ts";
import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";
import { principalKey } from "../../../services/principalKey.ts";
import type { ITeamMembersListProps } from "../interfaces/ITeamMembersListProps.ts";
import { useTeamMemberColumns } from "../hooks/useTeamMemberColumns.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The members of a team read so far, by name and kind, or why they could not be read.
 *
 * @param props The team, the query and its rows, and whether the viewer may remove members.
 * @returns The table.
 */
export function TeamMembersList({ team, canManage, members, rows }: ITeamMembersListProps): JSX.Element {
  const { i18n } = useHost();
  const t = useDirectoryText();
  const names = usePrincipalNames(rows);
  const nameOf = (member: IPrincipalReference): string => names.get(member.id) ?? member.id;
  const columns = useTeamMemberColumns({ team, canManage, nameOf });
  function handleRetry(): void {
    void members.refetch();
  }
  function handleMore(): void {
    void members.fetchNextPage();
  }
  return (
    <>
      {members.isError ? (
        <InlineReadError error={members.error} onRetry={handleRetry} />
      ) : (
        <DataTable
          caption={t("membersTitle")}
          columns={columns}
          rows={rows}
          getRowId={principalKey}
          isLoading={members.isPending}
          emptyState={t("membersEmpty")}
        />
      )}
      {members.hasNextPage && (
        <Button variant="ghost" isLoading={members.isFetchingNextPage} onClick={handleMore}>
          {i18n.t("orgAccess.loadMore")}
        </Button>
      )}
    </>
  );
}
