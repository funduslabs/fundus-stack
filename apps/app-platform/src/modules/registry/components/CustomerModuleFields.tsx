import { Field, Input, Textarea } from "@fundusstack/ui";
import type { JSX } from "react";
import { useRegistryText } from "../hooks/useRegistryText.ts";
import type { ICustomerModuleFieldsProps } from "../interfaces/ICustomerModuleFieldsProps.ts";
import { ModuleSlugField } from "./ModuleSlugField.tsx";

/**
 * The fields of a customer module: the slug (only when registering), the
 * name, the description and the URL of its server.
 *
 * @param props The form, its errors and what happens on a change.
 * @returns The fields.
 */
export function CustomerModuleFields({
  draft,
  errors,
  isNew,
  onChange,
}: ICustomerModuleFieldsProps): JSX.Element {
  const t = useRegistryText();
  return (
    <>
      {isNew && <ModuleSlugField draft={draft} error={errors.slug} onChange={onChange} />}
      <Field label={t("name")} description={t("modulesNameDescription")} error={errors.name} required>
        <Input
          maxLength={100}
          value={draft.name}
          onChange={(event) => onChange({ ...draft, name: event.target.value })}
        />
      </Field>
      <Field label={t("modulesDescriptionLabel")}>
        <Textarea
          maxLength={500}
          rows={2}
          value={draft.description}
          onChange={(event) => onChange({ ...draft, description: event.target.value })}
        />
      </Field>
      <Field label={t("url")} description={t("modulesUrlDescription")} error={errors.url} required>
        <Input
          type="url"
          inputMode="url"
          autoComplete="off"
          value={draft.url}
          onChange={(event) => onChange({ ...draft, url: event.target.value })}
        />
      </Field>
    </>
  );
}
