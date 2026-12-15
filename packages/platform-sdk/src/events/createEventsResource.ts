import { type Actor, FundusError } from "@fundusstack/core";
import { createTransportFetch } from "../http/createTransportFetch.ts";
import { answerOf, malformedAnswer, toPlatformError } from "../http/platformJsonApi.ts";
import type { DeliverableEvent } from "../interfaces/DeliverableEvent.ts";
import type { EventsResource } from "../interfaces/EventsResource.ts";
import type { EventsResourceInput } from "../interfaces/EventsResourceInput.ts";
import type { components } from "../openapi/v1.ts";

/**
 * Event delivery of a platform client (ADR G-0012 §5.3): `POST /events`
 * with the outbox event as a JSON:API document. Every credential used for
 * a delivery, the retry's included, must belong to the event's tenant,
 * since the platform takes the tenant and the producing service from the token. Only
 * `201` (accepted) and `200` (accepted earlier) with the event's id count
 * as delivered. The actor goes with `type`, `id` and
 * `act` only, since events carry ids, never names.
 */
export function createEventsResource(input: EventsResourceInput): EventsResource {
  return {
    publish: async (event) => {
      const { data, error, response } = await answerOf(
        input.api.POST("/api/platform/v1/events", {
          body: toEventsCreateDocument(event),
          headers: { accept: "application/vnd.api+json", "content-type": "application/vnd.api+json" },
          fetch: createTransportFetch({ ...input.transport, tenantId: event.tenantId }),
        }),
      );
      if (!response.ok) throw toPlatformError(response, error);
      if ((response.status !== 200 && response.status !== 201) || data?.data.id !== event.id) {
        throw malformedAnswer("POST /events");
      }
      return { status: response.status === 201 ? "created" : "alreadyAccepted" };
    },
  };
}

/** The `EventsCreateDocument` of an outbox event; refuses what the platform would not accept. */
function toEventsCreateDocument(event: DeliverableEvent): components["schemas"]["EventsCreateDocument"] {
  const data: unknown = event.data;
  if (!isRecord(data)) {
    throw new FundusError("bad_request", `The data of event ${event.id} is not an object.`);
  }
  return {
    data: {
      type: "events",
      id: event.id,
      attributes: {
        type: event.type,
        actor: actorOf(event.actor),
        occurredAt: event.occurredAt,
        data,
        ...(event.audience === undefined ? {} : { audience: [...event.audience] }),
      },
    },
  };
}

/** The actor without whatever else the object carries, such as a name. */
function actorOf(actor: Actor): components["schemas"]["EventsCreateDocument"]["data"]["attributes"]["actor"] {
  const act = actor.act === undefined ? {} : { act: { sub: actor.act.sub } };
  return actor.type === "system" ? { type: "system", ...act } : { type: actor.type, id: actor.id, ...act };
}

/** Whether a value is a plain JSON object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
