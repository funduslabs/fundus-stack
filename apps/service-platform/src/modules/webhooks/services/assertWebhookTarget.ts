import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { eventTypePattern } from "../../../constants/eventTypePattern.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { tenantUrlHostProblemOf } from "../../../services/tenantUrlHostProblemOf.ts";
import type { WebhookTargetInput } from "../interfaces/WebhookTargetInput.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Fails with `422` `validation_failed` and the pointer of the first member a
 * subscription cannot use: a URL that is not `https` (or `http` when
 * `platform.webhooks.allowHttp` is on), a URL whose host is a forbidden IP
 * address (`tenantUrlHostProblemOf`), or an entry of `eventTypes` that is no
 * event type or pattern.
 *
 * @param context - The application.
 * @param input - The URL and the event types, as far as they are given.
 * @returns Nothing, or the `422`.
 */
export function assertWebhookTarget(
  context: ApplicationContext,
  input: WebhookTargetInput,
): IResult<void, RequestError> {
  if (input.url !== undefined) {
    const url = checkUrl(context, input.url);
    if (!url.isOk) return url;
  }
  const index = (input.eventTypes ?? []).findIndex((eventType) => !eventTypePattern.test(eventType));
  if (index !== -1) {
    return invalid(`/data/attributes/eventTypes/${index}`, "Not an event type, a namespace with .* or *.");
  }
  return ok(undefined);
}

/** Checks the scheme and an IP literal host of an endpoint URL. */
function checkUrl(context: ApplicationContext, value: string): IResult<void, RequestError> {
  const url = new URL(value);
  const { allowHttp } = usePlatformConfig().webhooks;
  if (url.protocol !== "https:" && !(allowHttp && url.protocol === "http:")) {
    return invalid(
      "/data/attributes/url",
      allowHttp ? "The URL must be http or https." : "The URL must be https.",
    );
  }
  const problem = tenantUrlHostProblemOf(usePlatformConfig(), {
    url,
    throughGateway: usePlatformConfig().wayOut !== undefined,
  });
  return problem === undefined ? ok(undefined) : invalid("/data/attributes/url", problem);
}

/** The `422` of one member. */
function invalid(pointer: string, detail: string): IResult<never, RequestError> {
  return err({ code: "validation_failed", detail, source: { pointer } });
}
