import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import type { ServiceAccountChangeEventsInput } from "../interfaces/ServiceAccountChangeEventsInput.ts";

/**
 * Emits the events of a service account change: `platform.service_account.updated`
 * with the names of the changed attributes, and `platform.service_account.suspended`
 * or `platform.service_account.reactivated` when the status changed.
 */
export async function emitServiceAccountChangeEvents(
  context: RequestContext,
  input: ServiceAccountChangeEventsInput,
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
