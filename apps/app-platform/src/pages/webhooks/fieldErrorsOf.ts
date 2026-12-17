import { FundusError } from "@fundusstack/core";
import type { HostI18n } from "../../services/createHostI18n.ts";

/** Errors of the webhook form by field, as the platform points at them. */
export interface WebhookFieldErrors {
  readonly url?: string;
  readonly eventTypes?: string;
}

/**
 * The field errors of a refused subscription (`422` with `source.pointer`
 * at `url` or an entry of `eventTypes`), in the page's language; none when
 * the error points at no field.
 */
export function fieldErrorsOf(
  error: unknown,
  eventTypes: readonly string[],
  i18n: HostI18n,
): WebhookFieldErrors | undefined {
  if (!(error instanceof FundusError) || error.code !== "validation_failed") return undefined;
  const errors =
    (error.details as { errors?: { source?: { pointer?: unknown } }[] } | undefined)?.errors ?? [];
  const fields: { url?: string; eventTypes?: string } = {};
  for (const { source } of errors) {
    const pointer = typeof source?.pointer === "string" ? source.pointer : "";
    if (pointer === "/data/attributes/url") fields.url = i18n.t("webhooks.form.urlRefused");
    const entry = /^\/data\/attributes\/eventTypes\/(\d+)$/u.exec(pointer);
    if (entry !== null) {
      fields.eventTypes = i18n.t("webhooks.form.eventTypeRefused", {
        eventType: eventTypes[Number(entry[1])] ?? "",
      });
    }
  }
  return fields.url === undefined && fields.eventTypes === undefined ? undefined : fields;
}
