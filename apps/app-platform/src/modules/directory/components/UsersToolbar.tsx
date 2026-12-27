import { DataTableFilter, DataTableToolbar, Input } from "@fundusstack/module-sdk/components";
import { Search } from "lucide-react";
import type { JSX } from "react";
import type { IUserListProps } from "../interfaces/IUserListProps.ts";
import { USER_STATUSES } from "../constants/USER_STATUSES.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { USER_STATUS_TEXTS } from "../constants/USER_STATUS_TEXTS.ts";

/**
 * The search and the status filter above the users.
 *
 * @param props The list they change.
 * @returns The toolbar.
 */
export function UsersToolbar({ list }: IUserListProps): JSX.Element {
  const t = useDirectoryText();
  const search = (
    <Input
      type="search"
      leading={<Search />}
      placeholder={t("usersSearch")}
      aria-label={t("usersSearch")}
      className="w-full sm:w-sm"
      value={list.search}
      onChange={list.handleSearchChange}
    />
  );
  const status = {
    id: "status",
    label: t("usersStatus"),
    options: USER_STATUSES.map((value) => ({ value, label: t(USER_STATUS_TEXTS[value]) })),
    value: list.statuses,
    onValueChange: list.handleStatusesChange,
  };
  return (
    <DataTableToolbar search={search}>
      <DataTableFilter groups={[status]} />
    </DataTableToolbar>
  );
}
