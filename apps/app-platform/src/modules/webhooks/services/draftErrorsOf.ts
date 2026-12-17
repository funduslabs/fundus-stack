import type { IWebhooksTranslate } from "../interfaces/IWebhooksTranslate.ts";
import type { IWebhookDraft } from "../interfaces/IWebhookDraft.ts";
import type { IWebhookFieldErrors } from "../interfaces/IWebhookFieldErrors.ts";
import { eventTypesOf } from "./eventTypesOf.ts";
import { isWebUrl } from "./isWebUrl.ts";

/**
 * What the form can find wrong before it sends: an endpoint that is no
 * http(s) URL, and no event type.
 *
 * @param draft What the form holds.
 * @param t The texts of the webhook screens.
 * @returns The errors by field; empty when the draft can be sent.
 */
export function draftErrorsOf(draft: IWebhookDraft, t: IWebhooksTranslate): IWebhookFieldErrors {
  return {
    ...(isWebUrl(draft.url.trim()) ? {} : { url: t("formUrlInvalid") }),
    ...(eventTypesOf(draft.eventTypesText).length > 0 ? {} : { eventTypes: t("formEventTypesMissing") }),
  };
}
