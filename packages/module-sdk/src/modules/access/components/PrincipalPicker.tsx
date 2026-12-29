import type { ChangeEvent, JSX } from "react";
import { Field } from "../../components/components/Field.tsx";
import { Input } from "../../components/components/Input.tsx";
import { SegmentedControl, SegmentedControlItem } from "../../components/components/SegmentedControl.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IPrincipalPickerProps } from "../interfaces/IPrincipalPickerProps.ts";
import { PrincipalPickerList } from "./PrincipalPickerList.tsx";

/**
 * Chooses users, teams or service accounts: one kind at a time, searched by
 * name, with checkboxes. The choice survives switching the kind and the
 * search. Presentational: the product reads the candidates.
 *
 * @param props See {@link IPrincipalPickerProps}.
 * @returns The picker.
 */
export function PrincipalPicker(props: IPrincipalPickerProps): JSX.Element {
  const { types, type, onTypeChange, search, onSearchChange, ...list } = props;
  const t = useUiTranslation();
  function handleTypeChange(value: string): void {
    const next = types.find((candidate) => candidate === value);
    if (next !== undefined) onTypeChange(next);
  }
  function handleSearchChange(event: ChangeEvent<HTMLInputElement>): void {
    onSearchChange(event.target.value);
  }
  return (
    <div data-slot="principal-picker" className="flex flex-col gap-4">
      {types.length > 1 && (
        <SegmentedControl
          aria-label={t("principalPicker.kind")}
          value={type}
          onValueChange={handleTypeChange}
        >
          {types.map((candidate) => (
            <SegmentedControlItem key={candidate} value={candidate}>
              {t.fixed(`principalPicker.${candidate}`)}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      )}
      <Field label={t.fixed("principalPicker.search")} description={t.fixed("principalPicker.searchHint")}>
        <Input type="search" value={search} onChange={handleSearchChange} />
      </Field>
      <PrincipalPickerList {...list} />
    </div>
  );
}
