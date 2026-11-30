import { isIP } from "node:net";
import { FundusError } from "@fundusstack/core";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { WebhookTargetInput } from "../interfaces/WebhookTargetInput.ts";
import { isForbiddenAddress } from "../clients/isForbiddenAddress.ts";

/** An event type (`user.deactivated`), a namespace with `.*` (`user.*`), or `*`. */
const EVENT_TYPE_PATTERN = /^(?:\*|[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)*\.(?:[a-z][a-z0-9_]*|\*))$/u;

/**
 * Throws `422` `validation_failed` with the pointer of the first member a
 * subscription cannot use: a URL that is not `https` (or `http` when
 * `platform.webhooks.allowHttp` is on), a URL whose host is a forbidden IP
 * address (`isForbiddenAddress`; host names are checked when a delivery
 * connects), or an entry of `eventTypes` that is no event type or pattern.
 */
export function assertWebhookTarget(context: ApplicationContext, input: WebhookTargetInput): void {
  if (input.url !== undefined) assertUrl(context, input.url);
  const index = (input.eventTypes ?? []).findIndex((eventType) => !EVENT_TYPE_PATTERN.test(eventType));
  if (index !== -1) {
    throw invalid(`/data/attributes/eventTypes/${index}`, "Not an event type, a namespace with .* or *.");
  }
}

/** Checks the scheme and an IP literal host of an endpoint URL. */
function assertUrl(context: ApplicationContext, value: string): void {
  const url = new URL(value);
  const { allowHttp, allowedPrivateAddresses } = context.config.webhooks;
  if (url.protocol !== "https:" && !(allowHttp && url.protocol === "http:")) {
    throw invalid(
      "/data/attributes/url",
      allowHttp ? "The URL must be http or https." : "The URL must be https.",
    );
  }
  const host = url.hostname.replace(/^\[(.*)\]$/u, "$1");
  if (isIP(host) !== 0 && isForbiddenAddress({ address: host, allowed: allowedPrivateAddresses })) {
    throw invalid("/data/attributes/url", "The URL names a private, loopback or link-local address.");
  }
}

/** The `422` of one member. */
function invalid(pointer: string, detail: string): FundusError {
  return new FundusError("validation_failed", detail, { status: 422, details: { source: { pointer } } });
}
