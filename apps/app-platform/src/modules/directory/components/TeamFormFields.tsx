import { Alert, DialogBody, Field, Input, Textarea } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useTeamErrorText } from "../hooks/useTeamErrorText.ts";
import type { ITeamFormFieldsProps } from "../interfaces/ITeamFormFieldsProps.ts";
import { MAX_TEAM_DESCRIPTION_LENGTH } from "../constants/MAX_TEAM_DESCRIPTION_LENGTH.ts";
import { MAX_TEAM_NAME_LENGTH } from "../constants/MAX_TEAM_NAME_LENGTH.ts";

/**
 * The parent, name and description of a team and further fields, with the platform's refusal below them.
 *
 * @param props The values, the further fields, the refusal and what changes them.
 * @returns The body of the dialog.
 */
export function TeamFormFields(props: ITeamFormFieldsProps): JSX.Element {
  const { name, description, isManaged, error, onNameChange, onDescriptionChange } = props;
  const { i18n } = useHost();
  const t = useDirectoryText();
  const errorTextOf = useTeamErrorText();
  return (
    <DialogBody className="flex flex-col gap-5">
      {isManaged && <Alert tone="external">{t.fixed("teamsManagedForm")}</Alert>}
      {props.parentField}
      <Field
        label={i18n.fixed("orgAccess.name")}
        required
        isMissing={name.trim() === ""}
        disabled={isManaged}
      >
        <Input value={name} maxLength={MAX_TEAM_NAME_LENGTH} onChange={onNameChange} />
      </Field>
      <Field label={i18n.fixed("orgAccess.description")} disabled={isManaged}>
        <Textarea
          value={description}
          maxLength={MAX_TEAM_DESCRIPTION_LENGTH}
          onChange={onDescriptionChange}
        />
      </Field>
      {props.children}
      {error !== null && (
        <Alert tone="danger" role="alert" title={i18n.fixed("orgAccess.notSaved")}>
          {errorTextOf(error)}
        </Alert>
      )}
    </DialogBody>
  );
}
