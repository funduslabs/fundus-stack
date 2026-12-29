import { type ChangeEvent, type FormEvent, useState } from "react";
import type { ISecretCreateFormProps } from "../interfaces/ISecretCreateFormProps.ts";
import type { ISecretCreateFormState } from "../interfaces/ISecretCreateFormState.ts";
import { secretDraftErrors } from "../services/secretDraftErrors.ts";

/**
 * The name and value of a `SecretCreateForm`, checked once the user first submits.
 *
 * @param props The props of the form.
 * @returns What the form holds, its problems and its handlers.
 */
export function useSecretCreateForm({
  suggestedName,
  isSubmitting = false,
  onSubmit,
  onRefused,
}: ISecretCreateFormProps): ISecretCreateFormState {
  const [name, setName] = useState(suggestedName ?? "");
  const [value, setValue] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  function handleNameChange(event: ChangeEvent<HTMLInputElement>): void {
    setName(event.target.value);
  }
  function handleValueChange(event: ChangeEvent<HTMLTextAreaElement>): void {
    setValue(event.target.value);
  }
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    // In a popover, React passes the event on to the form around the field, which must not submit.
    event.stopPropagation();
    setHasSubmitted(true);
    const isValid = Object.keys(secretDraftErrors({ name, value })).length === 0;
    if (isSubmitting) return;
    if (isValid) onSubmit({ name, value });
    else onRefused?.();
  }
  const errors = hasSubmitted ? secretDraftErrors({ name, value }) : {};
  return { name, value, errors, handleNameChange, handleValueChange, handleSubmit };
}
