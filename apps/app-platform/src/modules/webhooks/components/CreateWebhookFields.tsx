import { UrlField } from "@fundusstack/module-sdk";
import { Field, Input } from "@fundusstack/module-sdk/components";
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
  function handleUrlChange(url: string): void {
    onChange({ ...draft, url });
  }
  return (
    <>
      <Field label={t("formUrl")} description={t("formUrlDescription")} error={fields.errors.url} required>
        <UrlField
          ref={fields.urlInput}
          placeholder={t("formUrlPlaceholder")}
          value={draft.url}
          onChange={handleUrlChange}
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
