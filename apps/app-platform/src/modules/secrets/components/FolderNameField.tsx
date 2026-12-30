import { Field, Input } from "@fundusstack/module-sdk/components";
import type { ChangeEvent, JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ICreateFolderFormPartProps } from "../interfaces/ICreateFolderFormPartProps.ts";

/**
 * The name of a new folder.
 *
 * @param props The state of the form.
 * @returns The field.
 */
export function FolderNameField({ form }: ICreateFolderFormPartProps): JSX.Element {
  const t = useSecretsText();
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    form.change({ name: event.target.value });
  }
  return (
    <Field
      label={t.fixed("createFolderName")}
      description={t.fixed("createFolderNameHint")}
      problem={form.nameProblem}
      required
    >
      <Input
        autoComplete="off"
        spellCheck={false}
        inputClassName="font-mono"
        value={form.draft.name}
        onChange={handleChange}
      />
    </Field>
  );
}
