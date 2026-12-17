import type { WebhookSecret } from "@fundusstack/platform-sdk";
import { type FormEvent, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { EMPTY_WEBHOOK_DRAFT } from "../constants/EMPTY_WEBHOOK_DRAFT.ts";
import type { ICreateWebhookForm } from "../interfaces/ICreateWebhookForm.ts";
import type { ICreateWebhookInput } from "../interfaces/ICreateWebhookInput.ts";
import type { IWebhookDraft } from "../interfaces/IWebhookDraft.ts";
import { draftErrorsOf } from "../services/draftErrorsOf.ts";
import { eventTypesOf } from "../services/eventTypesOf.ts";
import { fieldErrorsOf } from "../services/fieldErrorsOf.ts";
import { useCreateWebhook } from "./useCreateWebhook.ts";
import { useWebhookFieldErrors } from "./useWebhookFieldErrors.ts";

/**
 * The form that creates a webhook subscription: checks what it can before
 * it sends, one request at a time, and shows the platform's refusals at
 * their fields.
 *
 * @param onCreated Gets the created subscription and its secret, shown only once.
 * @returns The state of the form.
 */
export function useCreateWebhookForm(onCreated: (created: WebhookSecret) => void): ICreateWebhookForm {
  const { i18n } = useHost();
  const [draft, setDraft] = useState<IWebhookDraft>(EMPTY_WEBHOOK_DRAFT);
  const fields = useWebhookFieldErrors();
  const [failure, setFailure] = useState<string>();
  const reset = (): void => {
    setDraft(EMPTY_WEBHOOK_DRAFT);
    fields.showErrors({});
    setFailure(undefined);
  };
  const handleError = (error: unknown, input: ICreateWebhookInput): void => {
    const found = fieldErrorsOf(error, input.eventTypes, i18n);
    if (found === undefined) setFailure(error instanceof Error ? error.message : String(error));
    else fields.showErrors(found);
  };
  const handleCreated = (created: WebhookSecret): void => {
    reset();
    onCreated(created);
  };
  const create = useCreateWebhook({ onCreated: handleCreated, onError: handleError });
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (create.isPending) return;
    const found = draftErrorsOf(draft, i18n);
    setFailure(undefined);
    fields.showErrors(found);
    if (found.url !== undefined || found.eventTypes !== undefined) return;
    const eventTypes = eventTypesOf(draft.eventTypesText);
    void create.run({ url: draft.url.trim(), description: draft.description.trim(), eventTypes });
  };
  return { draft, fields, failure, isPending: create.isPending, handleChange: setDraft, handleSubmit, reset };
}
