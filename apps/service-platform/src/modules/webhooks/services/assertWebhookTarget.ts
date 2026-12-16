import { isForbiddenAddress } from "@fundusstack/events-server";
import { createAddressGuard } from "@fundusstack/server";
import { isIP } from "node:net";
import { FundusError } from "@fundusstack/core";
import { eventTypePattern } from "../../../config/eventTypePattern.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { WebhookTargetInput } from "../interfaces/WebhookTargetInput.ts";

/** What no installation reaches: loopback, link-local and metadata addresses. */
const ALWAYS_REFUSED = createAddressGuard();

/**
 * Throws `422` `validation_failed` with the pointer of the first member a
 * subscription cannot use: a URL that is not `https` (or `http` when
 * `platform.webhooks.allowHttp` is on), a URL whose host is a forbidden IP
 * address (host names are checked when a delivery connects), or an entry of
 * `eventTypes` that is no event type or pattern. With `platform.wayOut` the
 * gateway decides what a delivery reaches, so private addresses are accepted
 * and only what no installation reaches is refused here.
 */
export function assertWebhookTarget(context: ApplicationContext, input: WebhookTargetInput): void {
  if (input.url !== undefined) assertUrl(context, input.url);
  const index = (input.eventTypes ?? []).findIndex((eventType) => !eventTypePattern.test(eventType));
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
  if (context.config.wayOut !== undefined) {
    if (ALWAYS_REFUSED.isOk && !ALWAYS_REFUSED.value.checkHostAllowed(host).isOk) {
      throw invalid("/data/attributes/url", "The URL names a loopback, link-local or metadata address.");
    }
    return;
  }
  if (isIP(host) !== 0 && isForbiddenAddress({ address: host, allowed: allowedPrivateAddresses })) {
    throw invalid("/data/attributes/url", "The URL names a private, loopback or link-local address.");
  }
}

/** The `422` of one member. */
function invalid(pointer: string, detail: string): FundusError {
  return new FundusError("validation_failed", detail, { status: 422, details: { source: { pointer } } });
}
