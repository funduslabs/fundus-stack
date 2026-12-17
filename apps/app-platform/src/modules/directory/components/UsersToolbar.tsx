import { DataTableFilter, DataTableToolbar, Input } from "@fundusstack/ui";
import { Search } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IUserListProps } from "../interfaces/IUserListProps.ts";
import { USER_STATUSES } from "../constants/USER_STATUSES.ts";

/**
 * The search and the status filter above the users.
 *
 * @param props The list they change.
 * @returns The toolbar.
 */
export function UsersToolbar({ list }: IUserListProps): JSX.Element {
  const { i18n } = useHost();
  const search = (
    <Input
      type="search"
      leading={<Search />}
      placeholder={i18n.t("users.search")}
      aria-label={i18n.t("users.search")}
      className="w-full sm:w-sm"
      value={list.search}
      onChange={list.handleSearchChange}
    />
  );
  const status = {
    id: "status",
    label: i18n.t("users.status"),
    options: USER_STATUSES.map((value) => ({ value, label: i18n.t(`users.statuses.${value}`) })),
    value: list.statuses,
    onValueChange: list.handleStatusesChange,
  };
  return (
    <DataTableToolbar search={search}>
      <DataTableFilter groups={[status]} />
    </DataTableToolbar>
  );
}
