import { Alert, DialogBody, Field, Input, Textarea } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import type { IServiceAccountFieldsProps } from "../interfaces/IServiceAccountFieldsProps.ts";
import { ServiceAccountOwnerFields } from "./ServiceAccountOwnerFields.tsx";
import { ServiceAccountAccessFields } from "./ServiceAccountAccessFields.tsx";
import { useServiceAccountFieldErrors } from "../hooks/useServiceAccountFieldErrors.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";

/**
 * The fields of a new service account, with the platform's refusals at them; its roles and permissions only for holders of
 * `platform.manage_access`.
 *
 * @param props The form.
 * @returns The body of the dialog.
 */
export function ServiceAccountFields({ form }: IServiceAccountFieldsProps): JSX.Element {
  const t = useDirectoryText();
  const canManageAccess = useHolds(PLATFORM_PERMISSIONS.manageAccess);
  const errors = useServiceAccountFieldErrors(form);
  return (
    <DialogBody className="flex flex-col gap-4">
      {errors.other !== undefined && (
        <Alert tone="danger" role="alert">
          {errors.other}
        </Alert>
      )}
      <Field
        label={t.fixed("serviceAccountsFormName")}
        description={t.fixed("serviceAccountsFormNameDescription")}
        isMissing={form.draft.name.trim() === ""}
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
      <Field label={t.fixed("serviceAccountsFormDescription")} error={errors.description}>
        <Textarea
          value={form.draft.description}
          onChange={form.handleDescriptionChange}
          maxLength={500}
          rows={2}
        />
      </Field>
      <ServiceAccountOwnerFields form={form} errors={errors} />
      {canManageAccess && <ServiceAccountAccessFields form={form} />}
    </DialogBody>
  );
}
