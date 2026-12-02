import { isDeepStrictEqual } from "node:util";
import { FundusError } from "@funduslabs/core";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import type { ReceivedPlatformEvent } from "../interfaces/ReceivedPlatformEvent.ts";
import { authenticateCaller } from "../services/authenticateCaller.ts";
import { readJsonBody } from "../services/readJsonBody.ts";
import { sendJson } from "../services/sendJson.ts";

/**
 * `POST /api/platform/v1/events` (ADR G-0012 §5.3): the product delivers
 * an event of its outbox with its credential (`403` for anything else).
 * The type must be in the product's namespace and declared in its
 * manifest (`422`). `tenantId` and `source` come from the credential. The
 * first delivery is recorded (`201`); the same id with the same content
 * again is `200`, with other content `409`.
 */
export async function postEvents(input: FakeRequest): Promise<void> {
  const caller = await authenticateCaller(input);
  if (caller.kind !== "product") {
    throw new FundusError("forbidden", "Only product credentials deliver events.", { status: 403 });
  }
  const { state } = input;
  const data = asRecord((await readJsonBody(input.request))["data"]);
  const attributes = asRecord(data["attributes"]);
  const id = data["id"];
  const type = attributes["type"];
  const occurredAt = attributes["occurredAt"];
  const eventData = attributes["data"];
  const audience = attributes["audience"];
  if (
    data["type"] !== "events" ||
    typeof id !== "string" ||
    id === "" ||
    typeof type !== "string" ||
    typeof occurredAt !== "string" ||
    typeof attributes["actor"] !== "object" ||
    attributes["actor"] === null ||
    typeof eventData !== "object" ||
    eventData === null ||
    Array.isArray(eventData) ||
    (audience !== undefined && !Array.isArray(audience))
  ) {
    throw new FundusError("bad_request", "The body is not an EventsCreateDocument.", {
      status: 400,
      details: { source: { pointer: "/data" } },
    });
  }
  if (!type.startsWith(`${state.namespace}.`) || !state.manifest.events.includes(type)) {
    throw new FundusError("validation_failed", `${state.manifest.id} declares no event type ${type}.`, {
      status: 422,
      details: { source: { pointer: "/data/attributes/type" } },
    });
  }
  const event: ReceivedPlatformEvent = {
    id,
    type,
    source: `fundus-${state.manifest.id}`,
    tenantId: caller.tenantId,
    actor: attributes["actor"],
    occurredAt,
    data: eventData as Record<string, unknown>,
    ...(audience === undefined ? {} : { audience }),
    receivedAt: new Date().toISOString(),
  };
  const earlier = state.events.find(
    (received) => received.tenantId === caller.tenantId && received.id === id,
  );
  if (earlier !== undefined && !sameContent(earlier, event)) {
    throw new FundusError("conflict", "Another event was delivered with this id.", { status: 409 });
  }
  if (earlier === undefined) state.events.push(event);
  const { id: eventId, ...shown } = earlier ?? event;
  sendJson(input.response, {
    status: earlier === undefined ? 201 : 200,
    body: { data: { type: "events", id: eventId, attributes: shown } },
  });
}

/** A JSON object, or an empty one. */
function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

/** Whether two deliveries carry the same event. */
function sameContent(left: ReceivedPlatformEvent, right: ReceivedPlatformEvent): boolean {
  const { receivedAt: _left, ...leftContent } = left;
  const { receivedAt: _right, ...rightContent } = right;
  return isDeepStrictEqual(leftContent, rightContent);
}
