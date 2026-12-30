import { DataTableToolbar, Input } from "@fundusstack/module-sdk/components";
import type { ChangeEvent, JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { IServiceAccountsToolbarProps } from "../interfaces/IServiceAccountsToolbarProps.ts";

/**
 * The search above the service accounts.
 *
 * @param props The search and its change.
 * @returns The toolbar.
 */
export function ServiceAccountsToolbar({
  search,
  onSearchChange,
}: IServiceAccountsToolbarProps): JSX.Element {
  const t = useDirectoryText();
  function handleSearchChange(event: ChangeEvent<HTMLInputElement>): void {
    onSearchChange(event.target.value);
  }
  const field = (
    <Input
      type="search"
      placeholder={t("serviceAccountsSearch")}
      aria-label={t("serviceAccountsSearch")}
      className="w-full sm:w-sm"
      value={search}
      onChange={handleSearchChange}
    />
  );
  return <DataTableToolbar search={field} />;
}
