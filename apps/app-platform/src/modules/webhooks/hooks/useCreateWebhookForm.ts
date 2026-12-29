import { useUsageFlow } from "@fundusstack/module-sdk";
import type { IWebhookSecret } from "@fundusstack/platform-sdk";
import { type FormEvent, useState } from "react";
import { useWebhooksText } from "./useWebhooksText.ts";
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
 * @param isOpen Whether the form is open.
 * @param onCreated Gets the created subscription and its secret, shown only once.
 * @returns The state of the form.
 */
export function useCreateWebhookForm(
  isOpen: boolean,
  onCreated: (created: IWebhookSecret) => void,
): ICreateWebhookForm {
  const t = useWebhooksText();
  const [draft, setDraft] = useState<IWebhookDraft>(EMPTY_WEBHOOK_DRAFT);
  const fields = useWebhookFieldErrors();
  const [failure, setFailure] = useState<string>();
  const reset = (): void => {
    setDraft(EMPTY_WEBHOOK_DRAFT);
    fields.showErrors({});
    setFailure(undefined);
  };
  const handleError = (error: unknown, input: ICreateWebhookInput): void => {
    const found = fieldErrorsOf(error, input.eventTypes, t);
    if (found === undefined) setFailure(error instanceof Error ? error.message : String(error));
    else fields.showErrors(found);
  };
  const handleCreated = (created: IWebhookSecret): void => {
    reset();
    onCreated(created);
  };
  const flow = useUsageFlow({ flow: "create_webhook", isOpen });
  const create = useCreateWebhook({ flow, onCreated: handleCreated, onError: handleError });
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (create.isPending) return;
    const found = draftErrorsOf(draft, t);
    setFailure(undefined);
    fields.showErrors(found);
    if (found.url !== undefined || found.eventTypes !== undefined) return flow.fail();
    const eventTypes = eventTypesOf(draft.eventTypesText);
    create.mutate({ url: draft.url.trim(), description: draft.description.trim(), eventTypes });
  };
  return { draft, fields, failure, isPending: create.isPending, handleChange: setDraft, handleSubmit, reset };
}
