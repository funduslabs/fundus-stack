import { Combobox, Field, InfoPopover } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { TOP_LEVEL_OPTION } from "../constants/TOP_LEVEL_OPTION.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useTeamOptions } from "../hooks/useTeamOptions.ts";
import type { ITeamParentFieldProps } from "../interfaces/ITeamParentFieldProps.ts";

/**
 * The team a team goes below, or none for a top-level team.
 *
 * @param props The chosen team and what changes it.
 * @returns The field, a select with search.
 */
export function TeamParentField(props: ITeamParentFieldProps): JSX.Element {
  const { parentId, initial, movedId, onParentChange } = props;
  const t = useDirectoryText();
  const teams = useTeamOptions({ known: initial, movedId });
  function handleValueChange(value: string | null): void {
    onParentChange(value === null || value === TOP_LEVEL_OPTION ? undefined : value);
  }
  return (
    <Field
      label={t.fixed("teamsParent")}
      info={
        <InfoPopover title={t.fixed("teamsInheritedRoles")}>{t.fixed("teamsParentDescription")}</InfoPopover>
      }
    >
      <Combobox
        options={[{ value: TOP_LEVEL_OPTION, label: t("teamsParentNone") }, ...teams]}
        value={parentId ?? TOP_LEVEL_OPTION}
        onValueChange={handleValueChange}
        searchPlaceholder={t("teamsSearch")}
        emptyText={t("teamsNoMatch")}
      />
    </Field>
  );
}
