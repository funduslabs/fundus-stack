import { isDeepStrictEqual } from "node:util";
import { createUuidV7, FundusError } from "@fundusstack/core";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import type { ReceivedPlatformEvent } from "../interfaces/ReceivedPlatformEvent.ts";
import { eventsCreateDocumentSchema } from "../schemas/eventsCreateDocumentSchema.ts";
import { assertCallerPermission } from "../services/assertCallerPermission.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { readJsonBody } from "../services/readJsonBody.ts";
import { sendJson } from "../services/sendJson.ts";

/**
 * `POST /api/platform/v1/events`: the product delivers an event of its outbox
 * with its own JWT (`403` `permission_missing` for anything else) and the id of
 * the outbox entry as `Idempotency-Key` (`400` without one). The type must
 * start with the product's slug (`422`). `tenantId` comes from the credential
 * and the id of the event from the fake platform. The first delivery with a
 * key is recorded (`201`); the same key with the same content again is `200`,
 * with other content `409`.
 */
export async function postEvents(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  await assertCallerPermission({ state: input.state, caller, permission: "platform_publish_events" });
  const idempotencyKey = input.request.headers["idempotency-key"];
  if (typeof idempotencyKey !== "string" || idempotencyKey === "" || idempotencyKey.length > 255) {
    throw new FundusError("invalid_request", "Idempotency-Key is required.", {
      status: 400,
      details: { source: { header: "Idempotency-Key" } },
    });
  }
  const { state } = input;
  await assertCallerPermission({ state, caller, permission: "platform_publish_events" });
  const parsed = eventsCreateDocumentSchema.safeParse(await readJsonBody(input.request));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new FundusError(
      "invalid_request",
      `The body is not an EventsCreateDocument: ${issue?.message ?? ""}`,
      {
        status: 400,
        details: { source: { pointer: `/${issue?.path.join("/") ?? ""}` } },
      },
    );
  }
  const { attributes } = parsed.data.data;
  const { type, occurredAt, audience } = attributes;
  if (!type.startsWith(`${state.manifest.slug}.`)) {
    throw new FundusError(
      "validation_failed",
      `An event type of ${state.manifest.slug} starts with its slug.`,
      {
        status: 422,
        details: { source: { pointer: "/data/attributes/type" } },
      },
    );
  }
  const event: ReceivedPlatformEvent = {
    id: createUuidV7(),
    idempotencyKey,
    type,
    tenantId: caller.tenantId,
    actor: attributes.actor,
    occurredAt,
    data: attributes.data,
    ...(audience === undefined ? {} : { audience }),
    receivedAt: new Date().toISOString(),
  };
  const earlier = state.events.find(
    (received) => received.tenantId === caller.tenantId && received.idempotencyKey === idempotencyKey,
  );
  if (earlier !== undefined && !sameContent(earlier, event)) {
    throw new FundusError("conflict", "Another event was delivered with this Idempotency-Key.", {
      status: 409,
    });
  }
  if (earlier === undefined) state.events.push(event);
  const { id, idempotencyKey: _key, ...shown } = earlier ?? event;
  sendJson(input.response, {
    status: earlier === undefined ? 201 : 200,
    body: { data: { type: "events", id, attributes: shown } },
  });
}

/** Whether two deliveries carry the same event. */
function sameContent(left: ReceivedPlatformEvent, right: ReceivedPlatformEvent): boolean {
  const { id: _leftId, receivedAt: _left, ...leftContent } = left;
  const { id: _rightId, receivedAt: _right, ...rightContent } = right;
  return isDeepStrictEqual(leftContent, rightContent);
}
