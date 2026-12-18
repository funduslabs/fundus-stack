import type { IQueuedRelationshipsOutcome, IApplyQueuedRelationshipsArgs } from "@fundusstack/events-server";
import type { WorkContext } from "../interfaces/WorkContext.ts";
import { outboxDispatcherOf } from "../services/outboxDispatcherOf.ts";

/**
 * Writes the relationship changes a tenant's state change queued to
 * SpiceDB right after its commit, so the caller's next request is
 * authorised with them. Services call it after `withTenantTransaction`
 * when they queued relationships, which they reserve in the transaction
 * (`reserveQueuedRelationships`), so no dispatcher batch holds them. Messages the outbox dispatcher has
 * claimed meanwhile are waited for (at most two seconds), so a permission
 * given or taken applies to the next request. What fails stays in the
 * outbox for the dispatcher. Never fails; tells whether everything was
 * applied.
 */
export function applyQueuedRelationships(
  context: WorkContext,
  input: IApplyQueuedRelationshipsArgs,
): Promise<IQueuedRelationshipsOutcome> {
  // Only relationship changes are applied here; the events stay for the dispatcher of the service.
  const dispatcher = outboxDispatcherOf(context, { events: [] });
  if (!dispatcher.isOk) {
    context.logger.error("outbox dispatcher not created", { error: dispatcher.error });
    return Promise.resolve({ isApplied: false });
  }
  return dispatcher.value.applyQueuedRelationships(input);
}
