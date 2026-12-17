import type { User } from "@fundusstack/platform-sdk";
import { DataTable, EmptyState } from "@fundusstack/ui";
import { useNavigate } from "@tanstack/react-router";
import { Users } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IUserListProps } from "../interfaces/IUserListProps.ts";
import { useUserColumns } from "../hooks/useUserColumns.tsx";

/**
 * The table of the users read so far; a row opens the user.
 *
 * @param props The list to show.
 * @returns The table.
 */
export function UsersDataTable({ list }: IUserListProps): JSX.Element {
  const { i18n } = useHost();
  const navigate = useNavigate();
  const columns = useUserColumns();
  function handleRowClick(user: User): void {
    void navigate({ to: `/organization/users/${user.id}` });
  }
  return (
    <DataTable
      caption={i18n.t("users.title")}
      columns={columns}
      rows={list.rows}
      getRowId={(user) => user.id}
      onRowClick={handleRowClick}
      getRowLabel={(user) => user.displayName ?? user.id}
      sort={list.sort}
      onSortChange={list.handleSortChange}
      isLoading={list.users.isPending}
      emptyState={
        <EmptyState icon={<Users />} title={i18n.t("users.empty")} description={i18n.t("users.emptyHint")} />
      }
    />
  );
}
