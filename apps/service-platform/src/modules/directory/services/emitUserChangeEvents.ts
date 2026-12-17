import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import type { UserChangeEventsInput } from "../interfaces/UserChangeEventsInput.ts";

/**
 * Emits the events of a user change: `platform.user.updated` with the names of the
 * changed attributes, and `platform.user.deactivated` or `platform.user.reactivated` when the
 * status changed. Event data carries ids and names of attributes only.
 */
export async function emitUserChangeEvents(
  context: RequestContext,
  input: UserChangeEventsInput,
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
