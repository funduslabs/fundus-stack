import { UrlField } from "@fundusstack/module-sdk";
import { Field } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useSecretsText } from "../hooks/useSecretsText.ts";
import type { ISourceUrlFieldProps } from "../interfaces/ISourceUrlFieldProps.ts";

/**
 * The URL of a secret source: a custom one or an address another module offers.
 *
 * @param props The state of the form.
 * @returns The field.
 */
export function SourceUrlField({ form }: ISourceUrlFieldProps): JSX.Element {
  const t = useSecretsText();
  function handleChange(url: string): void {
    form.change({ url });
  }
  return (
    <Field
      label={t.fixed("sourceUrl")}
      description={t.fixed("sourceUrlHint")}
      problem={form.problems.url}
      error={form.errors.url}
      required
    >
      <UrlField value={form.draft.url} onChange={handleChange} />
    </Field>
  );
}
