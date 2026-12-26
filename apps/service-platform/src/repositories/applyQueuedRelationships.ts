import type {
  IQueuedRelationshipsOutcome,
  IApplyQueuedRelationshipsArgs,
} from "@fundusstack/server-sdk/events";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import { outboxDispatcherOf } from "../services/outboxDispatcherOf.ts";

/**
 * Writes the relationship changes a tenant's state change queued to
 * SpiceDB right after its commit, so the caller's next request is
 * authorised with them. Services call it after `withTenantTransaction`
 * when they queued relationships, which they reserve in the transaction
 * (`reserveQueuedRelationships`), so no dispatcher batch holds them. Messages the outbox dispatcher has
 * claimed meanwhile are waited for until it delivered them or its lease
 * (`durations.outboxLease`) ran out, then applied here, so a permission
 * given or taken applies to the next request. What fails stays in the
 * outbox for the dispatcher and is logged, because the caller's next
 * request may be refused until the dispatcher has applied it. Never fails;
 * tells whether everything was applied.
 *
 * @param context - The logger and span of the caller's work; failures are logged to it.
 * @param input - The tenant and the ids of the outbox messages the caller queued.
 * @returns Whether every queued relationship change was applied.
 */
export async function applyQueuedRelationships(
  context: IWorkContext,
  input: IApplyQueuedRelationshipsArgs,
): Promise<IQueuedRelationshipsOutcome> {
  // Only relationship changes are applied here; the events stay for the dispatcher of the service.
  const dispatcher = outboxDispatcherOf(context, { events: [] });
  if (!dispatcher.isOk) {
    context.logger.error("outbox dispatcher not created", { error: dispatcher.error });
    return { isApplied: false };
  }
  const outcome = await dispatcher.value.applyQueuedRelationships(input);
  if (!outcome.isApplied)
    context.logger.warn("queued relationships not applied", { tenantId: input.tenantId });
  return outcome;
}
