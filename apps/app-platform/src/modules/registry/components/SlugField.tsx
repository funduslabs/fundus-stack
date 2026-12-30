import { Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IDraftFieldProps } from "../interfaces/IDraftFieldProps.ts";

/**
 * The slug of a customer service to register.
 *
 * @param props The form, the field's error and what happens on a change.
 * @returns The field.
 */
export function SlugField({ draft, problem, error, onChange }: IDraftFieldProps): JSX.Element {
  const t = useRegistryText();
  return (
    <Field
      label={t.fixed("slug")}
      description={t.fixed("slugDescription")}
      problem={problem}
      error={error}
      required
    >
      <Input
        className="font-mono"
        autoComplete="off"
        spellCheck={false}
        value={draft.slug}
        onChange={(event) => onChange({ ...draft, slug: event.target.value })}
      />
    </Field>
  );
}
