import { type FundusEvent, FundusError } from "@fundusstack/core";
import { toPlatformError } from "../http/toPlatformError.ts";
import type { EventsResource } from "../interfaces/EventsResource.ts";
import type { EventsResourceInput } from "../interfaces/EventsResourceInput.ts";
import type { components } from "../openapi/v1.ts";

/** The actor types the platform accepts on a delivered event. */
const ACTOR_TYPES = new Set(["user", "service_account", "product", "operator", "system"]);

/**
 * Event delivery of a platform client (ADR G-0012 §5.3): `POST /events`
 * with the outbox event as a JSON:API document. The event must belong to
 * the tenant of the client's credential; the platform sets `source` and
 * `tenantId` from the token. The actor goes without `displayName`, since
 * event data carries ids, never names (ADR G-0012 §9.1).
 */
export function createEventsResource(input: EventsResourceInput): EventsResource {
  return {
    publish: async (event) => {
      const credential = await input.transport.credential();
      if (event.tenantId !== credential.tenantId) {
        throw new FundusError(
          "forbidden",
          `Event ${event.id} belongs to tenant ${event.tenantId}, the credential to ${credential.tenantId}.`,
        );
      }
      const { error, response } = await input.api.POST("/api/platform/v1/events", {
        body: toEventsCreateDocument(event),
        headers: { accept: "application/vnd.api+json", "content-type": "application/vnd.api+json" },
      });
      if (!response.ok) throw toPlatformError(response, error);
      return { status: response.status === 201 ? "created" : "alreadyAccepted" };
    },
  };
}

/** The `EventsCreateDocument` of an outbox event; refuses what the platform would not accept. */
function toEventsCreateDocument(event: FundusEvent): components["schemas"]["EventsCreateDocument"] {
  const actorType = event.actor.type;
  if (!isActorType(actorType)) {
    throw new FundusError(
      "bad_request",
      `Event ${event.id} has the actor type ${actorType}, which the platform does not accept.`,
    );
  }
  if (!isRecord(event.data)) {
    throw new FundusError("bad_request", `The data of event ${event.id} is not an object.`);
  }
  return {
    data: {
      type: "events",
      id: event.id,
      attributes: {
        type: event.type,
        actor: { type: actorType, id: event.actor.id },
        occurredAt: event.occurredAt,
        data: event.data,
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
