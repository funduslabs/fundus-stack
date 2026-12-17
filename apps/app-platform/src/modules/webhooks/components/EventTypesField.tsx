import { Field, Textarea } from "@fundusstack/ui";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { ICreateWebhookFieldsProps } from "../interfaces/ICreateWebhookFieldsProps.ts";

/**
 * The event types of a new webhook, one per line: exact types, namespaces
 * with `.*`, or `*`.
 *
 * @param props What the form holds, its errors and what takes a change.
 * @returns The field.
 */
export function EventTypesField({ draft, fields, onChange }: ICreateWebhookFieldsProps): JSX.Element {
  const { i18n } = useHost();
  return (
    <Field
      label={i18n.t("webhooks.form.eventTypes")}
      description={i18n.t("webhooks.form.eventTypesDescription")}
      error={fields.errors.eventTypes}
      required
    >
      <Textarea
        ref={fields.eventTypesInput}
        rows={3}
        className="font-mono"
        placeholder={i18n.t("webhooks.form.eventTypesPlaceholder")}
        spellCheck={false}
        value={draft.eventTypesText}
        onChange={(event) => onChange({ ...draft, eventTypesText: event.target.value })}
      />
    </Field>
  );
}
