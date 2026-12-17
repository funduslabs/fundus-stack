import { Alert, DialogBody, Field, Input, Textarea } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IServiceAccountFieldsProps } from "../interfaces/IServiceAccountFieldsProps.ts";
import { ServiceAccountOwnerFields } from "./ServiceAccountOwnerFields.tsx";
import { useServiceAccountFieldErrors } from "../hooks/useServiceAccountFieldErrors.ts";

/**
 * The fields of a new service account, with the platform's refusals at them.
 *
 * @param props The form.
 * @returns The body of the dialog.
 */
export function ServiceAccountFields({ form }: IServiceAccountFieldsProps): JSX.Element {
  const { i18n } = useHost();
  const errors = useServiceAccountFieldErrors(form);
  return (
    <DialogBody className="flex flex-col gap-4">
      {errors.other !== undefined && (
        <Alert tone="danger" role="alert">
          {errors.other}
        </Alert>
      )}
      <Field
        label={i18n.t("serviceAccounts.form.name")}
        description={i18n.t("serviceAccounts.form.nameDescription")}
        error={errors.name}
        required
      >
        <Input
          value={form.draft.name}
          onChange={form.handleNameChange}
          maxLength={120}
          autoComplete="off"
          required
        />
      </Field>
      <Field label={i18n.t("serviceAccounts.form.description")} error={errors.description}>
        <Textarea
          value={form.draft.description}
          onChange={form.handleDescriptionChange}
          maxLength={500}
          rows={2}
        />
      </Field>
      <ServiceAccountOwnerFields form={form} errors={errors} />
    </DialogBody>
  );
}
