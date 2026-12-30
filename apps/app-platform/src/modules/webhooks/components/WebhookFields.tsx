import { UrlField } from "@fundusstack/module-sdk";
import { Field, Input } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import { EventTypesField } from "./EventTypesField.tsx";
import type { IWebhookFieldsProps } from "../interfaces/IWebhookFieldsProps.ts";

/**
 * The fields of a webhook: endpoint, optional description and event
 * types (exact types, namespaces with `.*`, or `*`).
 *
 * @param props What the form holds, its errors and what takes a change.
 * @returns The fields.
 */
export function WebhookFields({ draft, problems, fields, onChange }: IWebhookFieldsProps): JSX.Element {
  const t = useWebhooksText();
  function handleUrlChange(url: string): void {
    onChange({ ...draft, url });
  }
  return (
    <>
      <Field
        label={t.fixed("formUrl")}
        description={t.fixed("formUrlDescription")}
        problem={problems.url}
        error={fields.errors.url}
        required
      >
        <UrlField placeholder={t("formUrlPlaceholder")} value={draft.url} onChange={handleUrlChange} />
      </Field>
      <Field label={t.fixed("formLabel")} description={t.fixed("formLabelDescription")}>
        <Input
          maxLength={500}
          value={draft.description}
          onChange={(event) => onChange({ ...draft, description: event.target.value })}
        />
      </Field>
      <EventTypesField draft={draft} problems={problems} fields={fields} onChange={onChange} />
    </>
  );
}
