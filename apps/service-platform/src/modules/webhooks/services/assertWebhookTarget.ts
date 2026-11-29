import { FundusError } from "@fundusstack/core";
import type { CreateWebhookSubscriptionInput } from "../interfaces/CreateWebhookSubscriptionInput.ts";

/** An event type (`user.deactivated`), a namespace with `.*` (`user.*`), or `*`. */
const EVENT_TYPE_PATTERN = /^(?:\*|[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)*\.(?:[a-z][a-z0-9_]*|\*))$/u;

/**
 * Throws `422` `validation_failed` with the pointer of the first member a
 * subscription cannot use: a URL that is not `http` or `https`, or an
 * entry of `eventTypes` that is no event type or pattern.
 */
export function assertWebhookTarget(input: CreateWebhookSubscriptionInput): void {
  const protocol = new URL(input.url).protocol;
  if (protocol !== "https:" && protocol !== "http:") {
    throw invalid("/data/attributes/url", "The URL must be http or https.");
  }
  const index = input.eventTypes.findIndex((eventType) => !EVENT_TYPE_PATTERN.test(eventType));
  if (index !== -1) {
    throw invalid(`/data/attributes/eventTypes/${index}`, "Not an event type, a namespace with .* or *.");
  }
}

/** The `422` of one member. */
function invalid(pointer: string, detail: string): FundusError {
  return new FundusError("validation_failed", detail, { status: 422, details: { source: { pointer } } });
}
