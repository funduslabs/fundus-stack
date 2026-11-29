import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import { dispatchOutboxMessage } from "./dispatchOutboxMessage.ts";
import type { TenantOutboxInput } from "./interfaces/TenantOutboxInput.ts";
import { claimTenantRelationshipMessages } from "./repositories/claimTenantRelationshipMessages.ts";

/**
 * Writes the relationship changes a tenant's state change queued to
 * SpiceDB right after its commit, so the caller's next request is
 * authorised with them. Services call it after `withTenantTransaction`
 * when they queued relationships; what fails here stays in the outbox for
 * the dispatcher. Never throws.
 */
export async function applyQueuedRelationships(
  context: ApplicationContext,
  input: TenantOutboxInput,
): Promise<void> {
  const messages = await claimTenantRelationshipMessages(context, input).catch((error: unknown) => {
    context.logger.warn("queued relationships not claimed", {
      tenantId: input.tenantId,
      reason: error instanceof Error ? error.message : String(error),
    });
    return [];
  });
  for (const message of messages) await dispatchOutboxMessage(context, message);
}
