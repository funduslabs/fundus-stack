import { isUuid } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { EventConsumer } from "../../../shared/outbox/interfaces/EventConsumer.ts";
import { findCustomerServiceOfAccount } from "../../../repositories/findCustomerServiceOfAccount.ts";
import { updateCustomerServiceRow } from "../repositories/updateCustomerServiceRow.ts";
import { queuePublisherChange } from "./queuePublisherChange.ts";

/**
 * Outbox consumer of `platform.service_account.deleted`: the customer service
 * the account belonged to has none any more, the account's right to deliver
 * events is deleted and `platform.customer_service.updated` is emitted.
 */
export const unlinkDeletedServiceAccount: EventConsumer = async (context, event) => {
  if (event.type !== "platform.service_account.deleted") return;
  const { serviceAccountId } = event.data as { readonly serviceAccountId?: unknown };
  if (typeof serviceAccountId !== "string" || !isUuid(serviceAccountId)) return;
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const current = await findCustomerServiceOfAccount(transaction, { serviceAccountId });
      if (current === undefined) return;
      await updateCustomerServiceRow(transaction, {
        customerServiceId: current.id,
        changes: { serviceAccountId: null },
      });
      await queuePublisherChange(transaction, { from: serviceAccountId, to: null });
      await emitEvent(transaction, {
        type: "platform.customer_service.updated",
        actor: event.actor,
        data: { customerServiceId: current.id, slug: current.slug, changed: ["serviceAccount"] },
      });
    },
  });
};
