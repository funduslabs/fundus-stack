import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IActor } from "../../core/interfaces/IActor.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { createTransportFetch } from "./createTransportFetch.ts";
import { platformError } from "../errors/platformError.ts";
import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";
import type { IDeliverableEvent } from "../interfaces/IDeliverableEvent.ts";
import type { IEventsResource } from "../interfaces/IEventsResource.ts";
import type { IPublishedEvent } from "../interfaces/IPublishedEvent.ts";
import type { ICreateEventsResourceArgs } from "../interfaces/ICreateEventsResourceArgs.ts";
import type { components } from "../../../generated/v1.ts";

/**
 * Event delivery of a platform client: `POST /events` with the outbox event
 * as a JSON:API document and the id of its outbox entry as
 * `Idempotency-Key`. Every credential used for a delivery, the retry's
 * included, must belong to the event's tenant, since the platform takes the
 * tenant and the producing service from the token. Only `201` (accepted) and
 * `200` (accepted earlier) with the event the platform stored count as
 * delivered. The event's `traceparent` (of the span that published it)
 * goes with it, so the platform's handling links to it. The actor goes with `type`, `id` and
 * `act` only, since events carry ids, never names.
 *
 * @param input - The platform's URL, the credentials to deliver with and the retry settings.
 * @returns The events resource, whose `publish` delivers one event.
 */
export function createEventsResource(input: ICreateEventsResourceArgs): IEventsResource {
  return {
    publish: async (event, options) => {
      const document = toEventsCreateDocument(event);
      if (!document.isOk) return document;
      const answered = await answerOf(
        input.api.POST("/api/platform/v1/events", {
          params: { header: { "Idempotency-Key": options?.idempotencyKey ?? event.id } },
          body: document.value,
          headers: { accept: "application/vnd.api+json", "content-type": "application/vnd.api+json" },
          fetch: createTransportFetch({ ...input.transport, tenantId: event.tenantId }),
        }),
      );
      if (!answered.isOk) return answered;
      const { data, error, response } = answered.value;
      if (!response.ok) return err(toPlatformError(response, error));
      return toPublishedEvent(response, data?.data.id);
    },
  };
}

/** The accepted event of an answer of `POST /events`: `201` or `200` with the id the platform assigned. */
function toPublishedEvent(response: Response, id: unknown): IResult<IPublishedEvent, IApiError> {
  if ((response.status !== 200 && response.status !== 201) || typeof id !== "string") {
    return err(malformedAnswer("POST /events"));
  }
  return ok({ status: response.status === 201 ? "created" : "alreadyAccepted", id });
}

/** The `EventsCreateDocument` of an outbox event; refuses what the platform would not accept. */
function toEventsCreateDocument(
  event: IDeliverableEvent,
): IResult<components["schemas"]["EventsCreateDocument"], IApiError> {
  const data: unknown = event.data;
  if (!isRecord(data)) {
    return err(platformError("bad_request", `The data of event ${event.id} is not an object.`));
  }
  return ok({
    data: {
      type: "events",
      attributes: {
        type: event.type,
        actor: actorOf(event.actor),
        occurredAt: event.occurredAt,
        data,
        ...(event.audience === undefined ? {} : { audience: [...event.audience] }),
        ...(event.traceparent === undefined ? {} : { traceparent: event.traceparent }),
      },
    },
  });
}

/** The actor without whatever else the object carries, such as a name. */
function actorOf(
  actor: IActor,
): components["schemas"]["EventsCreateDocument"]["data"]["attributes"]["actor"] {
  const act = actor.act === undefined ? {} : { act: { sub: actor.act.sub } };
  return actor.type === "system" ? { type: "system", ...act } : { type: actor.type, id: actor.id, ...act };
}

/** Whether a value is a plain JSON object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
