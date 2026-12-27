import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ITraceContext } from "../../http/interfaces/ITraceContext.ts";
import type { IEventTarget } from "../interfaces/IEventTarget.ts";
import type { ICreateOutboxDispatcherArgs } from "../interfaces/ICreateOutboxDispatcherArgs.ts";
import type { IOutboxEventPayload } from "../interfaces/IOutboxEventPayload.ts";
import type { IOutboxMessage } from "../interfaces/IOutboxMessage.ts";

/** The event target of an event message; a message without a name goes to the only target. */
function eventTargetOf<TUpdate, TFilter>(
  input: Pick<ICreateOutboxDispatcherArgs<TUpdate, TFilter>, "outbox" | "targets">,
  payload: IOutboxEventPayload,
): IResult<IEventTarget, Error> {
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
  input: Pick<ICreateOutboxDispatcherArgs<TUpdate, TFilter>, "outbox" | "targets">,
  message: IOutboxMessage<TUpdate, TFilter>,
  trace: ITraceContext,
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
    return err(new Error(`Unknown outbox message kind ${String(Reflect.get(payload, "kind"))}.`));
  }
  if (targets.relationships === undefined) return err(new Error("The outbox has no relationship target."));
  const resource = payload.resource === undefined ? {} : { resource: payload.resource };
  return payload.kind === "relationshipWrite"
    ? targets.relationships.write({ ...base, updates: payload.updates, ...resource })
    : targets.relationships.delete({ ...base, filter: payload.filter, ...resource });
}
