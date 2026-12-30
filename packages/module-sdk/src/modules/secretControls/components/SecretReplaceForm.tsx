import { type ChangeEvent, type FormEvent, type JSX, useState } from "react";
import { Field } from "../../components/components/Field.tsx";
import { Form } from "../../components/components/Form.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import { cn } from "../../components/services/cn.ts";
import type { ISecretReplaceFormProps } from "../interfaces/ISecretReplaceFormProps.ts";
import { secretValueError } from "../services/secretValueError.ts";
import { SecretCreateFormActions } from "./SecretCreateFormActions.tsx";
import { SecretValueInput } from "./SecretValueInput.tsx";

/**
 * The form for a new value of a secret, in a masked input that starts empty:
 * the old value is never shown. Once the user first submits, it checks the
 * value as `SecretCreateForm` does. Presentational: the product replaces the value.
 *
 * @param props See {@link ISecretReplaceFormProps}.
 * @returns The form.
 */
export function SecretReplaceForm(props: ISecretReplaceFormProps): JSX.Element {
  const isSubmitting = props.isSubmitting ?? false;
  const t = useUiTranslation();
  const [value, setValue] = useState("");
  const problem = secretValueError(value);
  function handleValueChange(event: ChangeEvent<HTMLTextAreaElement>): void {
    setValue(event.target.value);
  }
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (problem === undefined && !isSubmitting) props.onSubmit(value);
  }
  return (
    <Form
      onSubmit={handleSubmit}
      data-slot="secret-replace-form"
      className={cn("flex flex-col gap-4", props.className)}
    >
      <Field
        label={t.fixed("secretReplaceForm.value")}
        description={t.fixed("secretCreateForm.valueDescription")}
        required
        {...(problem && { problem: t.fixed(problem) })}
      >
        <SecretValueInput value={value} onChange={handleValueChange} disabled={isSubmitting} />
      </Field>
      <SecretCreateFormActions
        isSubmitting={isSubmitting}
        submitLabel={t("secretReplaceForm.submit")}
        {...(props.error !== undefined && { error: props.error })}
        {...(props.onCancel && { onCancel: props.onCancel })}
      />
    </Form>
  );
}
