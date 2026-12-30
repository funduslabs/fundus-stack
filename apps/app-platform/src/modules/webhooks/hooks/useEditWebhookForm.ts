import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import { type FormEvent, useState } from "react";
import type { IWebhookForm } from "../interfaces/IWebhookForm.ts";
import { draftErrorsOf } from "../services/draftErrorsOf.ts";
import { webhookChangesOf } from "../services/webhookChangesOf.ts";
import { webhookDraftOf } from "../services/webhookDraftOf.ts";
import { webhookInputOf } from "../services/webhookInputOf.ts";
import { useUpdateWebhook } from "./useUpdateWebhook.ts";
import { useWebhookRefusal } from "./useWebhookRefusal.ts";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * The form that changes a webhook, filled with its current values. Saving
 * without a change only closes it.
 *
 * @param subscription The subscription as it was when the form opened.
 * @param onDone Closes the form.
 * @returns The state of the form.
 */
export function useEditWebhookForm(
  subscription: IVersionedWebhookSubscription,
  onDone: () => void,
): IWebhookForm {
  const t = useWebhooksText();
  const [draft, setDraft] = useState(() => webhookDraftOf(subscription));
  const problems = draftErrorsOf(draft, t);
  const { fields, failure, refuse, forget } = useWebhookRefusal();
  const update = useUpdateWebhook({ subscription, onSaved: onDone, onError: refuse });
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (update.isPending) return;
    forget();
    if (Object.keys(problems).length > 0) return;
    const input = webhookInputOf(draft);
    if (Object.keys(webhookChangesOf(subscription, input)).length === 0) onDone();
    else update.mutate(input);
  };
  return {
    draft,
    problems,
    fields,
    failure,
    isPending: update.isPending,
    handleChange: setDraft,
    handleSubmit,
  };
}
