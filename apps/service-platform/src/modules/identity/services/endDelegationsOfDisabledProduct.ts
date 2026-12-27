import { ok } from "@fundusstack/platform-sdk/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { deleteDelegationRows } from "../repositories/deleteDelegationRows.ts";
import { endDelegation } from "./endDelegation.ts";
import { eventCutoffOf } from "../../../repositories/eventCutoffOf.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";

/**
 * Outbox consumer of `platform.product.disabled`: ends every delegation to
 * the service of that product, with `platform.delegation.revoked` (reason
 * `product_disabled`) for each. Its service account leaves the tenant with
 * the product, so the jwt-bearer grant refuses it already; enabling the
 * product again does not bring the delegations back. The actor is `system`:
 * an operator disables products, an event of an operator reaches only
 * internal subscribers, and the organization must see that its users'
 * delegations ended.
 *
 * @param context - The work context the tenant transaction is opened with.
 * @param event - The outbox event; other types are ignored.
 * @returns `ok` once the event is handled or ignored.
 */
export const endDelegationsOfDisabledProduct: IEventConsumer = async (context, event) => {
  if (event.type !== "platform.product.disabled") return ok(undefined);
  const productId = eventDataStringOf(event, "productId");
  if (productId === undefined) return ok(undefined);
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const ended = await deleteDelegationRows(transaction, {
        service: productId,
        createdUntil: eventCutoffOf(event),
      });
      for (const delegation of ended) {
        await endDelegation(transaction, {
          delegation,
          reason: "product_disabled",
          actor: { type: "system" },
        });
      }
    },
  });
  return ok(undefined);
};
