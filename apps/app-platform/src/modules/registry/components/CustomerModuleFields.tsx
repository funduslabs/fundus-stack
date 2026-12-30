import { Field, Input, Textarea } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerModuleFieldsProps } from "../interfaces/ICustomerModuleFieldsProps.ts";
import { ModuleSlugField } from "./ModuleSlugField.tsx";
import { ModuleUrlField } from "./ModuleUrlField.tsx";

/**
 * The fields of a customer module: the slug (only when registering), the
 * name, the description and the URL of its server.
 *
 * @param props The form, its errors and what happens on a change.
 * @returns The fields.
 */
export function CustomerModuleFields({
  draft,
  problems,
  errors,
  isNew,
  onChange,
}: ICustomerModuleFieldsProps): JSX.Element {
  const t = useRegistryText();
  return (
    <>
      {isNew && (
        <ModuleSlugField draft={draft} problem={problems.slug} error={errors.slug} onChange={onChange} />
      )}
      <Field
        label={t.fixed("name")}
        description={t.fixed("modulesNameDescription")}
        problem={problems.name}
        error={errors.name}
        required
      >
        <Input
          maxLength={100}
          value={draft.name}
          onChange={(event) => onChange({ ...draft, name: event.target.value })}
        />
      </Field>
      <Field label={t.fixed("modulesDescriptionLabel")}>
        <Textarea
          maxLength={500}
          rows={2}
          value={draft.description}
          onChange={(event) => onChange({ ...draft, description: event.target.value })}
        />
      </Field>
      <ModuleUrlField draft={draft} problem={problems.url} error={errors.url} onChange={onChange} />
    </>
  );
}
