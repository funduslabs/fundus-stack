import { Field, TagInput } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useEventTypeOptions } from "../hooks/useEventTypeOptions.ts";
import { useWebhooksText } from "../hooks/useWebhooksText.ts";
import type { IWebhookFieldsProps } from "../interfaces/IWebhookFieldsProps.ts";
import { eventTypesOf } from "../services/eventTypesOf.ts";

/**
 * The event types of a webhook: exact types, groups with `.*`, or `*`,
 * chosen from the suggestions or typed.
 *
 * @param props What the form holds, its errors and what takes a change.
 * @returns The field.
 */
export function EventTypesField({ draft, problems, fields, onChange }: IWebhookFieldsProps): JSX.Element {
  const t = useWebhooksText();
  const options = useEventTypeOptions();
  function handleValuesChange(values: readonly string[]): void {
    onChange({ ...draft, eventTypes: eventTypesOf(values) });
  }
  return (
    <Field
      label={t.fixed("formEventTypes")}
      description={t.fixed("formEventTypesDescription")}
      problem={problems.eventTypes}
      error={fields.errors.eventTypes}
      required
    >
      <TagInput
        options={options}
        values={draft.eventTypes}
        onValuesChange={handleValuesChange}
        placeholder={t("formEventTypesPlaceholder")}
        popupSide="top"
        canAddText
      />
    </Field>
  );
}
