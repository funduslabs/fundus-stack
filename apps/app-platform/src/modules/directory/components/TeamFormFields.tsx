import { Alert, DialogBody, Field, Input, Textarea } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { describeWriteError } from "../../../services/describeWriteError.ts";
import type { ITeamFormFieldsProps } from "../interfaces/ITeamFormFieldsProps.ts";
import { MAX_TEAM_DESCRIPTION_LENGTH } from "../constants/MAX_TEAM_DESCRIPTION_LENGTH.ts";
import { MAX_TEAM_NAME_LENGTH } from "../constants/MAX_TEAM_NAME_LENGTH.ts";

/**
 * The name and description of a team, with the platform's refusal below them.
 *
 * @param props The values, the refusal and what changes them.
 * @returns The body of the dialog.
 */
export function TeamFormFields({
  name,
  description,
  error,
  onNameChange,
  onDescriptionChange,
}: ITeamFormFieldsProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <DialogBody className="flex flex-col gap-5">
      <Field label={i18n.t("orgAccess.name")} required>
        <Input value={name} maxLength={MAX_TEAM_NAME_LENGTH} onChange={onNameChange} />
      </Field>
      <Field label={i18n.t("orgAccess.description")}>
        <Textarea
          value={description}
          maxLength={MAX_TEAM_DESCRIPTION_LENGTH}
          onChange={onDescriptionChange}
        />
      </Field>
      {error !== null && (
        <Alert tone="danger" role="alert" title={i18n.t("orgAccess.notSaved")}>
          {describeWriteError(i18n, error)}
        </Alert>
      )}
    </DialogBody>
  );
}
