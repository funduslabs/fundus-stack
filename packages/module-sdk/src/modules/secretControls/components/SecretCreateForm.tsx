import type { JSX } from "react";
import { NeverRecord } from "../../recording/components/NeverRecord.tsx";
import { Field } from "../../components/components/Field.tsx";
import { Form } from "../../components/components/Form.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { cn } from "../../components/services/cn.ts";
import { useSecretCreateForm } from "../hooks/useSecretCreateForm.ts";
import type { ISecretCreateFormProps } from "../interfaces/ISecretCreateFormProps.ts";
import { SecretCreateFolder } from "./SecretCreateFolder.tsx";
import { SecretCreateFormActions } from "./SecretCreateFormActions.tsx";
import { SecretNameInput } from "./SecretNameInput.tsx";
import { SecretValueInput } from "./SecretValueInput.tsx";

/**
 * The form for a new secret in a folder: its name, pre-filled from
 * `suggestedName`, and its value in a masked input. It checks each as
 * the platform does, once the user leaves the field or submits: a valid environment variable
 * name and a value of at most 64 KiB. Presentational: the product creates the secret.
 * It is never part of a recording of the screen.
 *
 * @param props See {@link ISecretCreateFormProps}.
 * @returns The form.
 */
export function SecretCreateForm(props: ISecretCreateFormProps): JSX.Element {
  const isSubmitting = props.isSubmitting ?? false;
  const t = useUiTranslation();
  const form = useSecretCreateForm(props);
  return (
    <NeverRecord>
      <Form
        onSubmit={form.handleSubmit}
        data-slot="secret-create-form"
        className={cn("flex flex-col gap-4", props.className)}
      >
        <SecretCreateFolder path={props.path} />
        <Field
          label={t.fixed("secretCreateForm.name")}
          description={t.fixed("secretCreateForm.nameDescription")}
          required
          {...(form.errors.name && { problem: t.fixed(form.errors.name) })}
        >
          <SecretNameInput value={form.name} onChange={form.handleNameChange} disabled={isSubmitting} />
        </Field>
        <Field
          label={t.fixed("secretCreateForm.value")}
          description={t.fixed("secretCreateForm.valueDescription")}
          required
          {...(form.errors.value && { problem: t.fixed(form.errors.value) })}
        >
          <SecretValueInput value={form.value} onChange={form.handleValueChange} disabled={isSubmitting} />
        </Field>
        <SecretCreateFormActions
          isSubmitting={isSubmitting}
          submitLabel={t("secretCreateForm.submit")}
          {...(props.error !== undefined && { error: props.error })}
          {...(props.onCancel && { onCancel: props.onCancel })}
        />
      </Form>
    </NeverRecord>
  );
}
