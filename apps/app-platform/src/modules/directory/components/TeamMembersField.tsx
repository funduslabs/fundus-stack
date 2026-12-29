import { Field, TagInput } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useTeamMemberOptions } from "../hooks/useTeamMemberOptions.tsx";
import type { ITeamMembersFieldProps } from "../interfaces/ITeamMembersFieldProps.ts";

/**
 * Users and service accounts to add to a team.
 *
 * @param props The choice, what changes it, the explanation and who is a member already.
 * @returns The field, a text field that suggests them and shows the chosen ones as tags.
 */
export function TeamMembersField(props: ITeamMembersFieldProps): JSX.Element {
  const { values, onValuesChange, description, excluded, popupSide = "bottom" } = props;
  const t = useDirectoryText();
  const options = useTeamMemberOptions();
  return (
    <Field label={t.fixed("teamsFormMembers")} description={description} isDescriptionFirst>
      <TagInput
        options={options.map((option) => ({ ...option, disabled: excluded?.has(option.value) ?? false }))}
        values={values}
        onValuesChange={onValuesChange}
        placeholder={t("teamsFormMembersPlaceholder")}
        popupSide={popupSide}
      />
    </Field>
  );
}
