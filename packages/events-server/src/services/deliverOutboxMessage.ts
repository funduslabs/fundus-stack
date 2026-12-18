import { err, type IResult, ok } from "@fundusstack/core";
import type { TraceContext } from "@fundusstack/server";
import type { EventTarget } from "../interfaces/EventTarget.ts";
import type { OutboxDispatcherInput } from "../interfaces/OutboxDispatcherInput.ts";
import type { OutboxEventPayload } from "../interfaces/OutboxEventPayload.ts";
import type { OutboxMessage } from "../interfaces/OutboxMessage.ts";

/** The event target of an event message; a message without a name goes to the only target. */
function eventTargetOf<TUpdate, TFilter>(
  input: Pick<OutboxDispatcherInput<TUpdate, TFilter>, "outbox" | "targets">,
  payload: OutboxEventPayload,
): IResult<EventTarget, Error> {
  const { outbox, targets } = input;
  const name = payload.target ?? (outbox.eventTargets.length === 1 ? outbox.eventTargets[0] : undefined);
  const target = name !== undefined && Object.hasOwn(targets.events, name) ? targets.events[name] : undefined;
  return target === undefined ? err(new Error(`No event target ${name ?? "(none)"}.`)) : ok(target);
}

/**
 * Delivers one message to the target of its kind, with the trace context of its span.
 *
 * @param input - The outbox and its targets.
 * @param message - The claimed message.
 * @param trace - The trace context of the message's span.
 * @returns The outcome of the target.
 */
export async function deliverOutboxMessage<TUpdate, TFilter>(
  input: Pick<OutboxDispatcherInput<TUpdate, TFilter>, "outbox" | "targets">,
  message: OutboxMessage<TUpdate, TFilter>,
  trace: TraceContext,
): Promise<IResult<void, unknown>> {
  const { targets } = input;
  const { payload, tenantId } = message;
  const base = { tenantId, messageId: message.id };
  if (payload.kind === "event") {
    if (payload.event.tenantId !== tenantId) {
      return err(new Error(`The event ${payload.event.id} belongs to another tenant than its message.`));
    }
    const target = eventTargetOf(input, payload);
    if (!target.isOk) return target;
    return target.value({ messageId: message.id, attempts: message.attempts, event: payload.event, trace });
  }
  if (payload.kind !== "relationshipWrite" && payload.kind !== "relationshipDelete") {
    return err(new Error(`Unknown outbox message kind ${String((payload as { kind?: unknown }).kind)}.`));
  }
  if (targets.relationships === undefined) return err(new Error("The outbox has no relationship target."));
  const resource = payload.resource === undefined ? {} : { resource: payload.resource };
  return payload.kind === "relationshipWrite"
    ? targets.relationships.write({ ...base, updates: payload.updates, ...resource })
    : targets.relationships.delete({ ...base, filter: payload.filter, ...resource });
}
