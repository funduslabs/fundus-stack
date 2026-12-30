import type { IUser } from "@fundusstack/platform-sdk";
import { DataTable, EmptyState } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import { Users } from "lucide-react";
import type { JSX } from "react";
import { ConfirmDialog } from "../../../components/ConfirmDialog.tsx";
import type { IUserListProps } from "../interfaces/IUserListProps.ts";
import { useUserColumns } from "../hooks/useUserColumns.tsx";
import { useUserRowActions } from "../hooks/useUserRowActions.tsx";
import { userRowClassesOf } from "../services/userRowClassesOf.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The table of the users read so far; a row opens the user.
 *
 * @param props The list to show.
 * @returns The table.
 */
export function UsersDataTable({ list }: IUserListProps): JSX.Element {
  const t = useDirectoryText();
  const navigate = useNavigate();
  const columns = useUserColumns();
  const { getRowActions, confirmation, close } = useUserRowActions();
  function handleRowClick(user: IUser): void {
    void navigate({ to: `/organization/users/${user.id}` });
  }
  return (
    <>
      <DataTable
        caption={t("usersTitle")}
        columns={columns}
        rows={list.rows}
        getRowId={(user) => user.id}
        onRowClick={handleRowClick}
        getRowActions={getRowActions}
        getRowClassName={userRowClassesOf}
        getRowLabel={(user) => user.displayName ?? user.id}
        sort={list.sort}
        onSortChange={list.handleSortChange}
        isLoading={list.users.isPending}
        emptyState={
          <EmptyState
            icon={<Users />}
            title={t.fixed("usersEmpty")}
            description={t.fixed("usersEmptyHint")}
          />
        }
      />
      <ConfirmDialog confirmation={confirmation} onClose={close} />
    </>
  );
}
