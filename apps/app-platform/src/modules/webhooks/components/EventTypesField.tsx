import { Field, Textarea } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { ICreateWebhookFieldsProps } from "../interfaces/ICreateWebhookFieldsProps.ts";

/**
 * The event types of a new webhook, one per line: exact types, namespaces
 * with `.*`, or `*`.
 *
 * @param props What the form holds, its errors and what takes a change.
 * @returns The field.
 */
export function EventTypesField({ draft, fields, onChange }: ICreateWebhookFieldsProps): JSX.Element {
  const t = useWebhooksText();
  return (
    <Field
      label={t.fixed("formEventTypes")}
      description={t.fixed("formEventTypesDescription")}
      error={fields.errors.eventTypes}
      required
    >
      <Textarea
        ref={fields.eventTypesInput}
        rows={3}
        className="font-mono"
        placeholder={t("formEventTypesPlaceholder")}
        spellCheck={false}
        value={draft.eventTypesText}
        onChange={(event) => onChange({ ...draft, eventTypesText: event.target.value })}
      />
    </Field>
  );
}
