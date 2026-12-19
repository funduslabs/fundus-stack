import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IEmitUserChangeEventsArgs } from "../interfaces/IEmitUserChangeEventsArgs.ts";

/**
 * Emits the events of a user change: `platform.user.updated` with the names of the
 * changed attributes, and `platform.user.deactivated` or `platform.user.reactivated` when the
 * status changed. Event data carries ids and names of attributes only.
 *
 * @param context - The request, whose principal is the events' actor.
 * @param input - The transaction to write the events in, the user and the changes applied to it.
 */
export async function emitUserChangeEvents(
  context: IRequestContext,
  input: IEmitUserChangeEventsArgs,
): Promise<void> {
  const { transaction, user, changes } = input;
  const actor = principalActorOf(context);
  const changed = Object.keys(changes).filter((name) => name !== "status");
  if (changed.length > 0) {
    await emitEvent(transaction, {
      type: "platform.user.updated",
      actor,
      data: { userId: user.id, changed },
    });
  }
  if (changes.status !== undefined) {
    const type = changes.status === "deactivated" ? "platform.user.deactivated" : "platform.user.reactivated";
    await emitEvent(transaction, { type, actor, data: { userId: user.id } });
  }
}
