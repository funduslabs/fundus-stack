import { Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { IModuleSlugFieldProps } from "../interfaces/IModuleSlugFieldProps.ts";

/**
 * The slug of a customer module to register: `x-` and a name.
 *
 * @param props The form, the field's error and what happens on a change.
 * @returns The field.
 */
export function ModuleSlugField({ draft, problem, error, onChange }: IModuleSlugFieldProps): JSX.Element {
  const t = useRegistryText();
  return (
    <Field
      label={t.fixed("slug")}
      description={t.fixed("modulesSlugDescription")}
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
