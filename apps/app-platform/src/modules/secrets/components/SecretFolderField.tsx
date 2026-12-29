import { Combobox, Field } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISecretFolderFieldProps } from "../interfaces/ISecretFolderFieldProps.ts";

/**
 * Chooses the folder of a new secret, for the command menu, which opens the
 * form without a folder.
 *
 * @param props The folders and the choice.
 * @returns The field.
 */
export function SecretFolderField({ paths, value, onChange }: ISecretFolderFieldProps): JSX.Element {
  const t = useSecretsText();
  function handleValueChange(path: string | null): void {
    if (path !== null) onChange(path);
  }
  return (
    <Field label={t.fixed("createSecretFolder")}>
      <Combobox
        options={paths.map((path) => ({ value: path, label: path }))}
        value={value}
        onValueChange={handleValueChange}
      />
    </Field>
  );
}
