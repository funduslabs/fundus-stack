import type { IWebhookDraft } from "../interfaces/IWebhookDraft.ts";
import type { IWebhookInput } from "../interfaces/IWebhookInput.ts";

/**
 * What is sent of the entries of the form.
 *
 * @param draft What the form holds.
 * @returns The entries without spaces around them.
 */
export function webhookInputOf(draft: IWebhookDraft): IWebhookInput {
  return {
    url: draft.url.trim(),
    description: draft.description.trim(),
    eventTypes: draft.eventTypes,
  };
}
