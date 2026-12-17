import { Field, Input, SegmentedControl, SegmentedControlItem } from "@fundusstack/ui";
import { type ChangeEvent, type JSX, useDeferredValue, useState } from "react";
import { MIN_SEARCH_LENGTH } from "../constants/MIN_SEARCH_LENGTH.ts";
import { useHost } from "../hooks/useHost.ts";
import type { IPrincipalPickerProps } from "../interfaces/IPrincipalPickerProps.ts";
import { PrincipalCandidates } from "./PrincipalCandidates.tsx";

/**
 * Chooses users, teams or service accounts of the organisation: one kind
 * at a time, searched by name, with checkboxes. The choice survives
 * switching the kind and the search.
 *
 * @param props The kinds, the choice and what cannot be chosen.
 * @returns The picker.
 */
export function PrincipalPicker({ types, ...choice }: IPrincipalPickerProps): JSX.Element {
  const { i18n } = useHost();
  const [type, setType] = useState(types[0] ?? "users");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search.trim());
  function handleTypeChange(value: string): void {
    const next = types.find((candidate) => candidate === value);
    if (next !== undefined) setType(next);
  }
  function handleSearchChange(event: ChangeEvent<HTMLInputElement>): void {
    setSearch(event.target.value);
  }
  return (
    <div className="flex flex-col gap-4">
      {types.length > 1 && (
        <SegmentedControl
          aria-label={i18n.t("orgAccess.picker.kind")}
          value={type}
          onValueChange={handleTypeChange}
        >
          {types.map((candidate) => (
            <SegmentedControlItem key={candidate} value={candidate}>
              {i18n.t(`orgAccess.picker.${candidate}`)}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      )}
      <Field label={i18n.t("orgAccess.picker.search")} description={i18n.t("orgAccess.picker.searchHint")}>
        <Input type="search" value={search} onChange={handleSearchChange} />
      </Field>
      <PrincipalCandidates
        type={type}
        search={deferredSearch.length >= MIN_SEARCH_LENGTH ? { search: deferredSearch } : {}}
        {...choice}
      />
    </div>
  );
}
