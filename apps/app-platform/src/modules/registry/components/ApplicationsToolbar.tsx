import { DataTableFilter, DataTableToolbar, Input } from "@fundusstack/ui";
import { Search } from "lucide-react";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { APPLICATION_STATUSES } from "../constants/APPLICATION_STATUSES.ts";
import type { IApplicationsToolbarProps } from "../interfaces/IApplicationsToolbarProps.ts";
import { isApplicationStatus } from "../services/isApplicationStatus.ts";

/**
 * The search by name and the filter by status above the applications.
 *
 * @param props The search and the statuses, and what changes them.
 * @returns The toolbar.
 */
export function ApplicationsToolbar({
  search,
  onSearchChange,
  statuses,
  onStatusesChange,
}: IApplicationsToolbarProps): JSX.Element {
  const { i18n } = useHost();
  const searchInput = (
    <Input
      type="search"
      leading={<Search />}
      placeholder={i18n.t("applications.search")}
      // Focus goes here when a change removed the row whose button opened a question.
      data-return-focus
      aria-label={i18n.t("applications.search")}
      className="w-full sm:w-sm"
      value={search}
      onChange={(event) => onSearchChange(event.target.value)}
    />
  );
  const status = {
    id: "status",
    label: i18n.t("applications.status"),
    options: APPLICATION_STATUSES.map((value) => ({ value, label: i18n.t(`applications.${value}`) })),
    value: statuses,
    onValueChange: (value: readonly string[]) => onStatusesChange(value.filter(isApplicationStatus)),
  };
  return (
    <DataTableToolbar search={searchInput}>
      <DataTableFilter groups={[status]} />
    </DataTableToolbar>
  );
}
