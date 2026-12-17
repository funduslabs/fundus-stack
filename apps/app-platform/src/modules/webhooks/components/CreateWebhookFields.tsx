import { Field, Input } from "@fundusstack/ui";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import { EventTypesField } from "./EventTypesField.tsx";
import type { ICreateWebhookFieldsProps } from "../interfaces/ICreateWebhookFieldsProps.ts";

/**
 * The fields of a new webhook: endpoint, optional description and event
 * types (exact types, namespaces with `.*`, or `*`).
 *
 * @param props What the form holds, its errors and what takes a change.
 * @returns The fields.
 */
export function CreateWebhookFields({ draft, fields, onChange }: ICreateWebhookFieldsProps): JSX.Element {
  const t = useWebhooksText();
  return (
    <>
      <Field label={t("formUrl")} description={t("formUrlDescription")} error={fields.errors.url} required>
        <Input
          ref={fields.urlInput}
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder={t("formUrlPlaceholder")}
          value={draft.url}
          onChange={(event) => onChange({ ...draft, url: event.target.value })}
        />
      </Field>
      <Field label={t("formLabel")} description={t("formLabelDescription")}>
        <Input
          maxLength={500}
          value={draft.description}
          onChange={(event) => onChange({ ...draft, description: event.target.value })}
        />
      </Field>
      <EventTypesField draft={draft} fields={fields} onChange={onChange} />
    </>
  );
}
