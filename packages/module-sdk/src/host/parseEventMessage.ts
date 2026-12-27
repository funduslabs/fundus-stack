import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IServerEventEnvelope } from "../interfaces/IServerEventEnvelope.ts";

/**
 * The event envelope of a message of the realtime channel.
 *
 * @param data - The `data` of the message, a JSON string.
 * @returns The frozen envelope; throws `internal` if the message is none.
 */
export function parseEventMessage(data: unknown): IServerEventEnvelope {
  const parsed: unknown = typeof data === "string" ? JSON.parse(data) : undefined;
  const envelope = typeof parsed === "object" && parsed !== null ? envelopeOf(parsed) : undefined;
  if (envelope === undefined) {
    throw new FundusError("internal", "The realtime channel sent a message that is not an event envelope.");
  }
  return envelope;
}

/** The frozen envelope of a parsed message; `undefined` if it is none. */
function envelopeOf(event: object): IServerEventEnvelope | undefined {
  if (
    !("id" in event && typeof event.id === "string") ||
    !("type" in event && typeof event.type === "string") ||
    !("tenantId" in event && typeof event.tenantId === "string") ||
    !("occurredAt" in event && typeof event.occurredAt === "string") ||
    !("data" in event)
  ) {
    return undefined;
  }
  // Only the members of the small envelope reach the modules.
  const { id, type, tenantId, occurredAt, data: payload } = event;
  return Object.freeze({ id, type, tenantId, occurredAt, data: payload, ...audienceOf(event) });
}

/** The `audience` of an event as `{ audience }`; empty without a list. */
function audienceOf(event: object): Pick<IServerEventEnvelope, "audience"> {
  const audience: unknown = Reflect.get(event, "audience");
  return Array.isArray(audience) ? { audience } : {};
}
