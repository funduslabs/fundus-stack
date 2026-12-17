import type { IHostI18n } from "../../../interfaces/IHostI18n.ts";
import type { IWebhookDraft } from "../interfaces/IWebhookDraft.ts";
import type { IWebhookFieldErrors } from "../interfaces/IWebhookFieldErrors.ts";
import { eventTypesOf } from "./eventTypesOf.ts";
import { isWebUrl } from "./isWebUrl.ts";

/**
 * What the form can find wrong before it sends: an endpoint that is no
 * http(s) URL, and no event type.
 *
 * @param draft What the form holds.
 * @param i18n The host's texts.
 * @returns The errors by field; empty when the draft can be sent.
 */
export function draftErrorsOf(draft: IWebhookDraft, i18n: IHostI18n): IWebhookFieldErrors {
  return {
    ...(isWebUrl(draft.url.trim()) ? {} : { url: i18n.t("webhooks.form.urlInvalid") }),
    ...(eventTypesOf(draft.eventTypesText).length > 0
      ? {}
      : { eventTypes: i18n.t("webhooks.form.eventTypesMissing") }),
  };
}
