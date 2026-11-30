import { setTimeout as sleep } from "node:timers/promises";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import { dispatchOutboxMessage } from "./dispatchOutboxMessage.ts";
import type { TenantOutboxInput } from "./interfaces/TenantOutboxInput.ts";
import { claimTenantRelationshipMessages } from "./repositories/claimTenantRelationshipMessages.ts";
import { countOpenTenantRelationshipMessages } from "./repositories/countOpenTenantRelationshipMessages.ts";

/** Longest wait for relationship writes another replica's dispatcher is applying. */
const MAX_WAIT_MS = 2000;

/** Pause between two looks at the tenant's open relationship messages. */
const POLL_MS = 20;

/**
 * Writes the relationship changes a tenant's state change queued to
 * SpiceDB right after its commit, so the caller's next request is
 * authorised with them. Services call it after `withTenantTransaction`
 * when they queued relationships. Messages the outbox dispatcher has
 * claimed meanwhile are waited for (at most two seconds), so a permission
 * given or taken applies to the next request. What fails stays in the
 * outbox for the dispatcher. Never throws.
 */
export async function applyQueuedRelationships(
  context: ApplicationContext,
  input: TenantOutboxInput,
): Promise<void> {
  const deadline = Date.now() + MAX_WAIT_MS;
  try {
    for (;;) {
      for (const message of await claimTenantRelationshipMessages(context, input)) {
        await dispatchOutboxMessage(context, message);
      }
      if ((await countOpenTenantRelationshipMessages(context, input)) === 0 || Date.now() > deadline) return;
      await sleep(POLL_MS);
    }
  } catch (error) {
    context.logger.warn("queued relationships not applied", {
      tenantId: input.tenantId,
      reason: error instanceof Error ? error.message : String(error),
    });
  }
}
