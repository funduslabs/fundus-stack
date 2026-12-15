import { withTenantTransaction } from "../../../shared/database/index.ts";
import { isTenantSuspendedEvent } from "../../../shared/isTenantSuspendedEvent.ts";
import { emitEvent, type EventConsumer } from "../../../shared/outbox/index.ts";
import { lockOpenTokensOfTenant } from "../repositories/lockOpenTokensOfTenant.ts";
import { updateToken } from "../repositories/updateToken.ts";

/**
 * Outbox consumer of the suspension of a tenant: revokes every personal
 * access token and API token the tenant had at that moment and emits
 * `platform.token.revoked` (reason `tenant_suspended`) for each. Tokens
 * created later stay.
 */
export const revokeTokensOfSuspendedTenant: EventConsumer = async (context, event) => {
  if (!isTenantSuspendedEvent(event)) return;
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const tokens = await lockOpenTokensOfTenant(transaction, { createdUntil: new Date(event.occurredAt) });
      for (const token of tokens) {
        await updateToken(transaction, { tokenId: token.id, changes: { revokedAt: new Date() } });
        await emitEvent(transaction, {
          type: "platform.token.revoked",
          actor: event.actor,
          data: { tokenId: token.id, principalType: token.principalType, reason: "tenant_suspended" },
        });
      }
    },
  });
};
