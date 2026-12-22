import type { JSX } from "react";
import { Field } from "../../../components/Field.tsx";
import { useUiTranslation } from "../../../hooks/useUiTranslation.ts";
import { cn } from "../../../services/cn.ts";
import { useSecretCreateForm } from "../hooks/useSecretCreateForm.ts";
import type { ISecretCreateFormProps } from "../interfaces/ISecretCreateFormProps.ts";
import { SecretCreateFormActions } from "./SecretCreateFormActions.tsx";
import { SecretNameInput } from "./SecretNameInput.tsx";
import { SecretValueInput } from "./SecretValueInput.tsx";

/**
 * The form for a new secret in a folder: its name, pre-filled from
 * `suggestedName`, and its value in a masked input. Once the user first
 * submits, it checks both as the platform does: a valid environment variable
 * name and a value of at most 64 KiB. Presentational: the product creates the secret.
 *
 * @param props See {@link ISecretCreateFormProps}.
 * @returns The form.
 */
export function SecretCreateForm(props: ISecretCreateFormProps): JSX.Element {
  const isSubmitting = props.isSubmitting ?? false;
  const t = useUiTranslation();
  const form = useSecretCreateForm(props);
  return (
    <form
      noValidate
      onSubmit={form.handleSubmit}
      data-slot="secret-create-form"
      className={cn("flex flex-col gap-4", props.className)}
    >
      <p className="text-sm text-fg-muted">
        {t("secretCreateForm.folder")} <span className="font-mono text-fg">{props.path}</span>
      </p>
      <Field
        label={t("secretCreateForm.name")}
        description={t("secretCreateForm.nameDescription")}
        required
        {...(form.errors.name && { error: t(form.errors.name) })}
      >
        <SecretNameInput value={form.name} onChange={form.handleNameChange} disabled={isSubmitting} />
      </Field>
      <Field
        label={t("secretCreateForm.value")}
        description={t("secretCreateForm.valueDescription")}
        required
        {...(form.errors.value && { error: t(form.errors.value) })}
      >
        <SecretValueInput value={form.value} onChange={form.handleValueChange} disabled={isSubmitting} />
      </Field>
      <SecretCreateFormActions
        isSubmitting={isSubmitting}
        submitLabel={t("secretCreateForm.submit")}
        {...(props.error !== undefined && { error: props.error })}
        {...(props.onCancel && { onCancel: props.onCancel })}
      />
    </form>
  );
}
