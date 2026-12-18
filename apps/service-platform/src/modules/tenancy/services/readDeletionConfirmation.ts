import { FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findProductDeletion } from "../../../repositories/findProductDeletion.ts";
import type { DeletionConfirmation } from "../interfaces/DeletionConfirmation.ts";
import type { DeletionEventType } from "../interfaces/DeletionEventType.ts";
import { listDeletionConfirmations } from "../repositories/listDeletionConfirmations.ts";
import { confirmingServiceOf } from "./confirmingServiceOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The confirmation the platform waits for, or has received, from the calling
 * service in the deletion that runs now; `404` when no such deletion runs,
 * also once the platform has finished it. A service asks before it deletes
 * the data of a product, so an event that arrives late, after the product was
 * enabled again, deletes nothing.
 */
export async function readDeletionConfirmation(
  context: RequestContext,
  eventType: DeletionEventType,
): Promise<DeletionConfirmation> {
  const service = confirmingServiceOf(context);
  const tenant = orThrowHttpError(requestTenantOf(context));
  const confirmation = await withTenantTransaction(context, {
    tenantId: tenant.id,
    work: async (transaction): Promise<DeletionConfirmation | undefined> => {
      if (eventType === "platform.tenant.purge_due") {
        return tenant.status === "being_deleted" ? tenantRowOf(transaction, service.slug) : undefined;
      }
      if (tenant.status !== "active") return undefined;
      const deletion = await findProductDeletion(transaction, { product: service.slug });
      if (deletion === undefined || deletion.purgeDueAt === null) return undefined;
      return { id: deletion.id, service: service.slug, confirmedAt: deletion.confirmedAt };
    },
  });
  if (confirmation === undefined) {
    throw new FundusError("not_found", "No such deletion is waiting for the service.", { status: 404 });
  }
  return confirmation;
}

/** The row of a service in the deletion of the transaction's tenant. */
async function tenantRowOf(
  transaction: TenantTransaction,
  service: string,
): Promise<DeletionConfirmation | undefined> {
  const rows = await listDeletionConfirmations(transaction);
  return rows.find((row) => row.service === service);
}
