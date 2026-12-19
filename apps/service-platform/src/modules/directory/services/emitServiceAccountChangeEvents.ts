import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IEmitServiceAccountChangeEventsArgs } from "../interfaces/IEmitServiceAccountChangeEventsArgs.ts";

/**
 * Emits the events of a service account change: `platform.service_account.updated`
 * with the names of the changed attributes, and `platform.service_account.suspended`
 * or `platform.service_account.reactivated` when the status changed.
 *
 * @param context - The request, whose principal is the events' actor.
 * @param input - The transaction to write the events in, the service account and the changes applied to it.
 */
export async function emitServiceAccountChangeEvents(
  context: IRequestContext,
  input: IEmitServiceAccountChangeEventsArgs,
): Promise<void> {
  const { transaction, serviceAccount, changes } = input;
  const actor = principalActorOf(context);
  const data = { serviceAccountId: serviceAccount.id };
  const changed = Object.keys(changes).filter((name) => name !== "status");
  if (changed.length > 0) {
    await emitEvent(transaction, {
      type: "platform.service_account.updated",
      actor,
      data: { ...data, changed },
    });
  }
  if (changes.status !== undefined) {
    const type =
      changes.status === "suspended"
        ? "platform.service_account.suspended"
        : "platform.service_account.reactivated";
    await emitEvent(transaction, { type, actor, data });
  }
}
