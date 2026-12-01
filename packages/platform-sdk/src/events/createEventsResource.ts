import { FundusError } from "@funduslabs/core";
import { answerOf } from "../http/answerOf.ts";
import { createTransportFetch } from "../http/createTransportFetch.ts";
import { malformedAnswer } from "../http/malformedAnswer.ts";
import { toPlatformError } from "../http/toPlatformError.ts";
import type { DeliverableEvent } from "../interfaces/DeliverableEvent.ts";
import type { EventsResource } from "../interfaces/EventsResource.ts";
import type { EventsResourceInput } from "../interfaces/EventsResourceInput.ts";
import type { components } from "../openapi/v1.ts";

/** The actor types the platform accepts on a delivered event. */
const ACTOR_TYPES = new Set(["user", "service_account", "product", "operator", "system"]);

/**
 * Event delivery of a platform client (ADR G-0012 §5.3): `POST /events`
 * with the outbox event as a JSON:API document. Every credential used for
 * a delivery, the retry's included, must belong to the event's tenant,
 * since the platform takes `tenantId` and `source` from the token. Only
 * `201` (accepted) and `200` (accepted earlier) with the event's id count
 * as delivered. The actor goes without `displayName`, since event data
 * carries ids, never names (ADR G-0012 §9.1); a `pseudonymous` actor keeps
 * its marker (ADR 0013).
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
  const actorType: string = event.actor.type;
  if (!isActorType(actorType)) {
    throw new FundusError(
      "bad_request",
      `Event ${event.id} has the actor type ${actorType}, which the platform does not accept.`,
    );
  }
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
        actor:
          event.actor.pseudonymous === true
            ? { type: "user", id: event.actor.id, pseudonymous: true }
            : { type: actorType, id: event.actor.id },
        occurredAt: event.occurredAt,
        data,
        ...(event.audience === undefined ? {} : { audience: [...event.audience] }),
      },
    },
  };
}

/** Whether an actor type is one the platform accepts. */
function isActorType(
  type: string,
): type is NonNullable<components["schemas"]["FundusEvent"]["actor"]["type"]> {
  return ACTOR_TYPES.has(type);
}

/** Whether a value is a plain JSON object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
