import { Field, Input } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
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
  const { i18n } = useHost();
  return (
    <>
      <Field
        label={i18n.t("webhooks.form.url")}
        description={i18n.t("webhooks.form.urlDescription")}
        error={fields.errors.url}
        required
      >
        <Input
          ref={fields.urlInput}
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder={i18n.t("webhooks.form.urlPlaceholder")}
          value={draft.url}
          onChange={(event) => onChange({ ...draft, url: event.target.value })}
        />
      </Field>
      <Field label={i18n.t("webhooks.form.label")} description={i18n.t("webhooks.form.labelDescription")}>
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
