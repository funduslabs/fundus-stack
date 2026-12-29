import { DataTable, type IPrincipalReference, principalKey } from "@fundusstack/module-sdk/components";
import { type JSX, useContext } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { useOpenPrincipal } from "../../../hooks/useOpenPrincipal.ts";
import { usePrincipalNames } from "../../../hooks/usePrincipalNames.ts";
import { useRowDialog } from "../../../hooks/useRowDialog.ts";
import type { ITeamMemberMove } from "../interfaces/ITeamMemberMove.ts";
import type { ITeamMembersListProps } from "../interfaces/ITeamMembersListProps.ts";
import { useTeamMemberColumns } from "../hooks/useTeamMemberColumns.tsx";
import { useTeamMemberRowActions } from "../hooks/useTeamMemberRowActions.tsx";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { PrincipalSelectionContext } from "../providers/PrincipalSelectionContext.ts";
import { MoreTeamMembers } from "./MoreTeamMembers.tsx";
import { MoveTeamMemberDialog } from "./MoveTeamMemberDialog.tsx";

/**
 * The members of a team read so far, by name and kind, or why they could not be read.
 *
 * @param props The team, the query and its rows, and whether the viewer may change its members.
 * @returns The table.
 */
export function TeamMembersList({ team, canManage, members, rows }: ITeamMembersListProps): JSX.Element {
  const t = useDirectoryText();
  const names = usePrincipalNames(rows);
  const nameOf = (member: IPrincipalReference): string => names.get(member.id) ?? member.id;
  const columns = useTeamMemberColumns(nameOf);
  const dialog = useRowDialog<ITeamMemberMove>();
  const getRowActions = useTeamMemberRowActions({ team, canManage, nameOf, onMove: dialog.choose });
  const openPage = useOpenPrincipal();
  const selection = useContext(PrincipalSelectionContext);
  function handleRetry(): void {
    void members.refetch();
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
          getRowLabel={nameOf}
          onRowClick={selection?.select ?? openPage}
          openRowId={selection?.selected && principalKey(selection.selected)}
          getRowActions={getRowActions}
          isLoading={members.isPending}
          emptyState={t.fixed("membersEmpty")}
        />
      )}
      <MoreTeamMembers members={members} />
      {dialog.choice !== undefined && (
        <MoveTeamMemberDialog key={dialog.id} move={dialog.choice} {...dialog.state} />
      )}
    </>
  );
}
