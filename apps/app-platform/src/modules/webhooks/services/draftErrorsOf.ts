import type { IWebhooksTranslate } from "../interfaces/IWebhooksTranslate.ts";
import type { IWebhookDraft } from "../interfaces/IWebhookDraft.ts";
import type { IWebhookFieldErrors } from "../interfaces/IWebhookFieldErrors.ts";
import { EVENT_TYPE_PATTERN } from "../constants/EVENT_TYPE_PATTERN.ts";
import { isWebUrl } from "./isWebUrl.ts";

/**
 * What the form can find wrong before it sends: an endpoint that is no
 * http(s) URL, no event type, and an entry that is none.
 *
 * @param draft What the form holds.
 * @param t The texts of the webhook screens.
 * @returns The errors by field; empty when the draft can be sent.
 */
export function draftErrorsOf(draft: IWebhookDraft, t: IWebhooksTranslate): IWebhookFieldErrors {
  const eventTypes = eventTypesErrorOf(draft.eventTypes, t);
  return {
    ...(isWebUrl(draft.url.trim()) ? {} : { url: t("formUrlInvalid") }),
    ...(eventTypes === undefined ? {} : { eventTypes }),
  };
}

/**
 * What is wrong with the event types.
 *
 * @param eventTypes The entries of the field.
 * @param t The texts of the webhook screens.
 * @returns The error; none when all of them can be sent.
 */
function eventTypesErrorOf(eventTypes: readonly string[], t: IWebhooksTranslate): string | undefined {
  if (eventTypes.length === 0) return t("formEventTypesMissing");
  const eventType = eventTypes.find((entry) => !EVENT_TYPE_PATTERN.test(entry));
  return eventType === undefined ? undefined : t("formEventTypeInvalid", { eventType });
}
