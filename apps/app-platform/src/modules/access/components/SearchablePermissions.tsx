import type { JSX } from "react";
import { AccessSearch } from "./AccessSearch.tsx";
import { AllPermissionsChecklist } from "./AllPermissionsChecklist.tsx";
import type { ISearchablePermissionsProps } from "../interfaces/ISearchablePermissionsProps.ts";
import { useSteadySearch } from "../hooks/useSteadySearch.ts";

/**
 * Every permission of the organisation as checkboxes, below a search. What is checked stays checked while the
 * search hides it.
 *
 * @param props The choice and whether every checkbox is locked.
 * @returns The search and the checklist.
 */
export function SearchablePermissions(props: ISearchablePermissionsProps): JSX.Element {
  const { search, setSearch, list } = useSteadySearch();
  return (
    <div className="flex flex-col gap-5">
      <AccessSearch kind="permissions" search={search} onSearchChange={setSearch} />
      <div {...list}>
        <AllPermissionsChecklist {...props} search={search} />
      </div>
    </div>
  );
}
