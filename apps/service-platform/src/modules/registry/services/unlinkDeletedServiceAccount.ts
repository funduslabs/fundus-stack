import { isUuid, ok } from "@fundusstack/platform-sdk/core";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { findCustomerServiceOfAccount } from "../../../repositories/findCustomerServiceOfAccount.ts";
import { updateCustomerServiceRow } from "../repositories/updateCustomerServiceRow.ts";
import { queuePublisherChange } from "./queuePublisherChange.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";

/**
 * Outbox consumer of `platform.service_account.deleted`: the customer service
 * the account belonged to has none any more, the account's right to deliver
 * events is deleted and `platform.customer_service.updated` is emitted.
 *
 * @param context - The context of the consumer's work.
 * @param event - The event from the outbox; other types and an unusable account id are skipped.
 * @returns `ok` once handled or skipped, or the error of the transaction, so the event is retried.
 */
export const unlinkDeletedServiceAccount: IEventConsumer = async (context, event) => {
  if (event.type !== "platform.service_account.deleted") return ok(undefined);
  const serviceAccountId = eventDataStringOf(event, "serviceAccountId");
  if (serviceAccountId === undefined || !isUuid(serviceAccountId)) return ok(undefined);
  return runTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const current = await findCustomerServiceOfAccount(transaction, { serviceAccountId });
      if (current === undefined) return ok(undefined);
      const updated = await updateCustomerServiceRow(transaction, {
        customerServiceId: current.id,
        changes: { serviceAccountId: null },
      });
      if (!updated.isOk) return updated;
      await queuePublisherChange(transaction, { from: serviceAccountId, to: null });
      await emitEvent(transaction, {
        type: "platform.customer_service.updated",
        actor: event.actor,
        data: { customerServiceId: current.id, slug: current.slug, changed: ["serviceAccount"] },
      });
      return ok(undefined);
    },
  });
};
