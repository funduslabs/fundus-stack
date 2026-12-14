import { withTenantTransaction } from "../../../shared/database/index.ts";
import { emitEvent, type EventConsumer } from "../../../shared/outbox/index.ts";
import { lockOpenTokensOfSubject } from "../repositories/lockOpenTokensOfSubject.ts";
import { updateToken } from "../repositories/updateToken.ts";

/** The events whose principal loses its tokens, the data member naming it, and the reason. */
const REMOVALS: Readonly<
  Record<string, { readonly principalType: string; readonly member: string; readonly reason: string }>
> = {
  "platform.user.deactivated": { principalType: "user", member: "userId", reason: "user_deactivated" },
  "platform.user.deleted": { principalType: "user", member: "userId", reason: "user_deleted" },
  "platform.service_account.deleted": {
    principalType: "service_account",
    member: "serviceAccountId",
    reason: "service_account_deleted",
  },
};

/**
 * Outbox consumer of `platform.user.deactivated`, `platform.user.deleted` and `platform.service_account.deleted`:
 * revokes every token the user or service account had at that moment and
 * emits `platform.token.revoked` for each. Authentication refuses them already, so
 * this makes the end permanent and visible; tokens of a later reactivation
 * stay.
 */
export const revokeTokensOfRemovedPrincipal: EventConsumer = async (context, event) => {
  const removal = REMOVALS[event.type];
  if (removal === undefined) return;
  const subjectId = (event.data as Readonly<Record<string, unknown>>)[removal.member];
  if (typeof subjectId !== "string") return;
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const tokens = await lockOpenTokensOfSubject(transaction, {
        subjectId,
        createdUntil: new Date(event.occurredAt),
      });
      for (const token of tokens) {
        await updateToken(transaction, { tokenId: token.id, changes: { revokedAt: new Date() } });
        await emitEvent(transaction, {
          type: "platform.token.revoked",
          actor: event.actor,
          data: { tokenId: token.id, principalType: removal.principalType, reason: removal.reason },
        });
      }
    },
  });
};
