import { DataTableToolbar, Input } from "@fundusstack/module-sdk/components";
import { type ChangeEvent, type JSX, useState } from "react";
import { useAccessText } from "../hooks/useAccessText.ts";
import type { ISearchableRolesProps } from "../interfaces/ISearchableRolesProps.ts";
import { matchesRole } from "../services/matchesRole.ts";
import { RolesTable } from "./RolesTable.tsx";

/**
 * The roles with a search by name and description. All roles are
 * read already, so the search needs no request.
 *
 * @param props The roles, once read.
 * @returns The search and the table.
 */
export function SearchableRoles({ roles }: ISearchableRolesProps): JSX.Element {
  const t = useAccessText();
  const [search, setSearch] = useState("");
  function handleSearchChange(event: ChangeEvent<HTMLInputElement>): void {
    setSearch(event.target.value);
  }
  const searchInput = (
    <Input
      type="search"
      placeholder={t("rolesSearch")}
      aria-label={t("rolesSearch")}
      className="w-full sm:w-sm"
      value={search}
      onChange={handleSearchChange}
    />
  );
  return (
    <div>
      <DataTableToolbar search={searchInput} />
      <RolesTable roles={roles?.filter((role) => matchesRole(role, search))} search={search.trim()} />
    </div>
  );
}
