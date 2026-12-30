import { UrlField } from "@fundusstack/module-sdk";
import { Field } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IModuleSlugFieldProps } from "../interfaces/IModuleSlugFieldProps.ts";

/**
 * The URL of the server of a customer module.
 *
 * @param props The form, the field's error and what happens on a change.
 * @returns The field.
 */
export function ModuleUrlField({ draft, problem, error, onChange }: IModuleSlugFieldProps): JSX.Element {
  const t = useRegistryText();
  function handleUrlChange(url: string): void {
    onChange({ ...draft, url });
  }
  return (
    <Field
      label={t.fixed("url")}
      description={t.fixed("modulesUrlDescription")}
      problem={problem}
      error={error}
      required
    >
      <UrlField value={draft.url} onChange={handleUrlChange} />
    </Field>
  );
}
