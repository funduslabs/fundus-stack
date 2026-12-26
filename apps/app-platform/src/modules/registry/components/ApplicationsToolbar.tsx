import { DataTableFilter, DataTableToolbar, Input } from "@fundusstack/module-sdk/components";
import { Search } from "lucide-react";
import type { JSX } from "react";
import { APPLICATION_STATUS_TEXTS } from "../constants/APPLICATION_STATUS_TEXTS.ts";
import { APPLICATION_STATUSES } from "../constants/APPLICATION_STATUSES.ts";
import type { IApplicationsToolbarProps } from "../interfaces/IApplicationsToolbarProps.ts";
import { isApplicationStatus } from "../services/isApplicationStatus.ts";
import { useRegistryText } from "../hooks/useRegistryText.ts";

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
  const t = useRegistryText();
  const searchInput = (
    <Input
      type="search"
      leading={<Search />}
      placeholder={t("applicationsSearch")}
      // Focus goes here when a change removed the row whose button opened a question.
      data-return-focus
      aria-label={t("applicationsSearch")}
      className="w-full sm:w-sm"
      value={search}
      onChange={(event) => onSearchChange(event.target.value)}
    />
  );
  const status = {
    id: "status",
    label: t("applicationsStatus"),
    options: APPLICATION_STATUSES.map((value) => ({ value, label: t(APPLICATION_STATUS_TEXTS[value]) })),
    value: statuses,
    onValueChange: (value: readonly string[]) => onStatusesChange(value.filter(isApplicationStatus)),
  };
  return (
    <DataTableToolbar search={searchInput}>
      <DataTableFilter groups={[status]} />
    </DataTableToolbar>
  );
}
