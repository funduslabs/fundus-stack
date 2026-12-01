import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import type { UserChangeEventsInput } from "../interfaces/UserChangeEventsInput.ts";

/**
 * Emits the events of a user change: `user.updated` with the names of the
 * changed attributes, and `user.deactivated` or `user.reactivated` when the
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
    await emitEvent(transaction, { type: "user.updated", actor, data: { userId: user.id, changed } });
  }
  if (changes.status !== undefined) {
    const type = changes.status === "deactivated" ? "user.deactivated" : "user.reactivated";
    await emitEvent(transaction, { type, actor, data: { userId: user.id } });
  }
}
