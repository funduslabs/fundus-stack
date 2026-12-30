import { useUsageFlow } from "@fundusstack/module-sdk";
import type { IWebhookSecret } from "@fundusstack/platform-sdk";
import { type FormEvent, useState } from "react";
import { useWebhooksText } from "./useWebhooksText.ts";
import { EMPTY_WEBHOOK_DRAFT } from "../constants/EMPTY_WEBHOOK_DRAFT.ts";
import type { ICreateWebhookForm } from "../interfaces/ICreateWebhookForm.ts";
import type { IWebhookDraft } from "../interfaces/IWebhookDraft.ts";
import { draftErrorsOf } from "../services/draftErrorsOf.ts";
import { webhookInputOf } from "../services/webhookInputOf.ts";
import { useCreateWebhook } from "./useCreateWebhook.ts";
import { useWebhookRefusal } from "./useWebhookRefusal.ts";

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
  const problems = draftErrorsOf(draft, t);
  const { fields, failure, refuse, forget } = useWebhookRefusal();
  const reset = (): void => {
    setDraft(EMPTY_WEBHOOK_DRAFT);
    forget();
  };
  const handleCreated = (created: IWebhookSecret): void => {
    reset();
    onCreated(created);
  };
  const flow = useUsageFlow({ flow: "create_webhook", isOpen });
  const create = useCreateWebhook({ flow, onCreated: handleCreated, onError: refuse });
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (create.isPending) return;
    forget();
    if (problems.url !== undefined || problems.eventTypes !== undefined) return flow.fail();
    create.mutate(webhookInputOf(draft));
  };
  return {
    draft,
    problems,
    fields,
    failure,
    isPending: create.isPending,
    handleChange: setDraft,
    handleSubmit,
    reset,
  };
}
