import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IWebhooksTranslate } from "../interfaces/IWebhooksTranslate.ts";
import type { IWebhookFieldErrors } from "../interfaces/IWebhookFieldErrors.ts";

/**
 * The field errors of a refused subscription (`422` with `source.pointer`
 * at `url` or an entry of `eventTypes`), in the page's language; none when
 * the error points at no field.
 *
 * @param error What the platform answered.
 * @param eventTypes The event types that were sent.
 * @param t The texts of the webhook screens.
 * @returns The errors by field, or `undefined`.
 */
export function fieldErrorsOf(
  error: unknown,
  eventTypes: readonly string[],
  t: IWebhooksTranslate,
): IWebhookFieldErrors | undefined {
  if (!(error instanceof FundusError) || error.code !== "validation_failed") return undefined;
  const fields: { url?: string; eventTypes?: string } = {};
  for (const pointer of pointersOf(error.details)) {
    if (pointer === "/data/attributes/url") fields.url = t("formUrlRefused");
    const entry = /^\/data\/attributes\/eventTypes\/(\d+)$/u.exec(pointer);
    if (entry !== null) {
      fields.eventTypes = t("formEventTypeRefused", {
        eventType: eventTypes[Number(entry[1])] ?? "",
      });
    }
  }
  return fields.url === undefined && fields.eventTypes === undefined ? undefined : fields;
}

/**
 * The `source.pointer` of every error of an answer; an empty one where an
 * error has none.
 *
 * @param details The details of the `FundusError`.
 * @returns The pointers.
 */
function pointersOf(details: unknown): string[] {
  if (typeof details !== "object" || details === null || !("errors" in details)) return [];
  const { errors } = details;
  if (!Array.isArray(errors)) return [];
  return errors.map((entry: unknown) => {
    if (typeof entry !== "object" || entry === null || !("source" in entry)) return "";
    const { source } = entry;
    if (typeof source !== "object" || source === null || !("pointer" in source)) return "";
    return typeof source.pointer === "string" ? source.pointer : "";
  });
}
