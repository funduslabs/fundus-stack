import { Field, Input, Textarea } from "@fundusstack/module-sdk/components";
import type { ChangeEvent, JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useAccessText } from "../hooks/useAccessText.ts";
import type { IRoleFormFieldsProps } from "../interfaces/IRoleFormFieldsProps.ts";
import { MAX_ROLE_DESCRIPTION_LENGTH } from "../constants/MAX_ROLE_DESCRIPTION_LENGTH.ts";
import { MAX_ROLE_NAME_LENGTH } from "../constants/MAX_ROLE_NAME_LENGTH.ts";

/**
 * The name and description of a role.
 *
 * @param props The values, whether the name is taken, and their changes.
 * @returns The fields.
 */
export function RoleFormFields({
  name,
  isNameTaken,
  description,
  onNameChange,
  onDescriptionChange,
}: IRoleFormFieldsProps): JSX.Element {
  const { i18n } = useHost();
  const t = useAccessText();
  function handleNameChange(event: ChangeEvent<HTMLInputElement>): void {
    onNameChange(event.target.value);
  }
  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>): void {
    onDescriptionChange(event.target.value);
  }
  return (
    <>
      <Field
        label={i18n.fixed("orgAccess.name")}
        required
        isMissing={name.trim() === ""}
        problem={isNameTaken && t.fixed("rolesNameTaken")}
      >
        <Input value={name} maxLength={MAX_ROLE_NAME_LENGTH} onChange={handleNameChange} />
      </Field>
      <Field label={i18n.fixed("orgAccess.description")}>
        <Textarea
          value={description}
          maxLength={MAX_ROLE_DESCRIPTION_LENGTH}
          onChange={handleDescriptionChange}
        />
      </Field>
    </>
  );
}
