import { Field, TagInput } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useRoleOptions } from "../hooks/useRoleOptions.ts";
import type { ITeamRolesFieldProps } from "../interfaces/ITeamRolesFieldProps.ts";
import { InheritedRolesField } from "./InheritedRolesField.tsx";

/**
 * The roles a new team gives to its direct members, below those it inherits from its parent.
 *
 * @param props The choice, what changes it and the chosen parent.
 * @returns The field: the inherited roles to read only, then a text field that suggests the others.
 */
export function TeamRolesField({ parentId, values, onValuesChange }: ITeamRolesFieldProps): JSX.Element {
  const t = useDirectoryText();
  const options = useRoleOptions();
  return (
    <Field
      label={t.fixed("teamsFormRoles")}
      description={t.fixed("teamsFormRolesDescription")}
      isDescriptionFirst
    >
      <InheritedRolesField parentId={parentId} isNested />
      <TagInput
        options={options}
        values={values}
        onValuesChange={onValuesChange}
        placeholder={t("teamsFormRolesPlaceholder")}
      />
    </Field>
  );
}
