import { isDeepStrictEqual } from "node:util";
import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import type { IReceivedPlatformEvent } from "../interfaces/IReceivedPlatformEvent.ts";
import { eventsCreateDocumentSchema } from "../schemas/eventsCreateDocumentSchema.ts";
import { checkCallerPermission } from "./checkCallerPermission.ts";
import { authenticateCaller } from "./authenticateCaller.ts";
import { readJsonBody } from "./readJsonBody.ts";
import { sendJson } from "./sendJson.ts";
import { receivedEventKeyOf } from "./receivedEventKeyOf.ts";

/**
 * `POST /api/platform/v1/events`: the product delivers an event of its outbox
 * with its own JWT (`403` `permission_missing` for anything else) and the id of
 * the outbox entry as `Idempotency-Key` (`400` without one). The type must
 * start with the product's slug (`422`). `tenantId` comes from the credential
 * and the id of the event from the fake platform. The first delivery with a
 * key is recorded (`201`); the same key with the same content again is `200`,
 * with other content `409`.
 *
 * @param input - The product's request with its event, the response to write and the fake platform's state.
 * @returns Nothing once the answer is written, or the error to answer (`401`, `403`, `400`, `422`, `409`).
 */
export async function postEvents(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const authenticated = await authenticateCaller(input);
  if (!authenticated.isOk) return authenticated;
  const caller = authenticated.value;
  const { state } = input;
  const permitted = await checkCallerPermission({ state, caller, permission: "platform_publish_events" });
  if (!permitted.isOk) return permitted;
  const idempotencyKey = idempotencyKeyOf(input);
  if (!idempotencyKey.isOk) return idempotencyKey;
  const event = await readEvent(input, { tenantId: caller.tenantId, idempotencyKey: idempotencyKey.value });
  if (!event.isOk) return event;
  const key = receivedEventKeyOf(caller.tenantId, idempotencyKey.value);
  const earlier = state.events.get(key);
  if (earlier !== undefined && !sameContent(earlier, event.value)) {
    return err({ code: "conflict", detail: "Another event was delivered with this Idempotency-Key." });
  }
  if (earlier === undefined) state.events.set(key, event.value);
  const { id, idempotencyKey: _key, traceparent: _trace, ...shown } = earlier ?? event.value;
  sendJson(input.response, {
    status: earlier === undefined ? 201 : 200,
    body: { data: { type: "events", id, attributes: shown } },
  });
  return ok(undefined);
}

/** The `Idempotency-Key` of the request, the id of the outbox entry; `400` without one or for one too long. */
function idempotencyKeyOf(input: IFakeRequest): IResult<string, IFakeError> {
  const idempotencyKey = input.request.headers["idempotency-key"];
  if (typeof idempotencyKey !== "string" || idempotencyKey === "" || idempotencyKey.length > 255) {
    return err({
      code: "invalid_request",
      detail: "Idempotency-Key is required.",
      source: { header: "Idempotency-Key" },
    });
  }
  return ok(idempotencyKey);
}

/**
 * The event of the request's `EventsCreateDocument` as the fake platform
 * records it; `400` for another body, `422` for a type that does not start
 * with the product's slug.
 */
async function readEvent(
  input: IFakeRequest,
  delivery: { readonly tenantId: string; readonly idempotencyKey: string },
): Promise<IResult<IReceivedPlatformEvent, IFakeError>> {
  const { state } = input;
  const body = await readJsonBody(input.request);
  if (!body.isOk) return body;
  const parsed = eventsCreateDocumentSchema.safeParse(body.value);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return err({
      code: "invalid_request",
      detail: `The body is not an EventsCreateDocument: ${issue?.message ?? ""}`,
      source: { pointer: `/${issue?.path.join("/") ?? ""}` },
    });
  }
  const { attributes } = parsed.data.data;
  const { type, occurredAt, audience, traceparent } = attributes;
  if (!type.startsWith(`${state.manifest.slug}.`)) {
    return err({
      code: "validation_failed",
      detail: `An event type of ${state.manifest.slug} starts with its slug.`,
      source: { pointer: "/data/attributes/type" },
    });
  }
  return ok({
    id: createUuidV7(),
    idempotencyKey: delivery.idempotencyKey,
    type,
    tenantId: delivery.tenantId,
    actor: attributes.actor,
    occurredAt,
    data: attributes.data,
    ...(audience === undefined ? {} : { audience }),
    ...(traceparent === undefined ? {} : { traceparent }),
    receivedAt: new Date().toISOString(),
  });
}

/** Whether two deliveries carry the same event. */
function sameContent(left: IReceivedPlatformEvent, right: IReceivedPlatformEvent): boolean {
  const { id: _leftId, receivedAt: _left, traceparent: _leftTrace, ...leftContent } = left;
  const { id: _rightId, receivedAt: _right, traceparent: _rightTrace, ...rightContent } = right;
  return isDeepStrictEqual(leftContent, rightContent);
}
