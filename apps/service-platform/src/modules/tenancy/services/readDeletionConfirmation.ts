import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findProductDeletion } from "../../../repositories/findProductDeletion.ts";
import type { IDeletionConfirmation } from "../interfaces/IDeletionConfirmation.ts";
import type { IDeletionEventType } from "../interfaces/IDeletionEventType.ts";
import { listDeletionConfirmations } from "../repositories/listDeletionConfirmations.ts";
import { confirmingServiceOf } from "./confirmingServiceOf.ts";

/**
 * The confirmation the platform waits for, or has received, from the calling
 * service in the deletion that runs now; `404` when no such deletion runs,
 * also once the platform has finished it. A service asks before it deletes
 * the data of a product, so an event that arrives late, after the product was
 * enabled again, deletes nothing.
 *
 * @param context - The request context.
 * @param eventType - The event whose deletion the service asks about.
 * @returns The confirmation, or why there is none.
 */
export async function readDeletionConfirmation(
  context: IRequestContext,
  eventType: IDeletionEventType,
): Promise<IResult<IDeletionConfirmation, IRequestError>> {
  const service = confirmingServiceOf(context);
  if (!service.isOk) return service;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const { id: tenantId, status } = tenant.value;
  const { slug } = service.value;
  const confirmation = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IDeletionConfirmation | undefined> => {
      if (eventType === "platform.tenant.purge_due") {
        return status === "being_deleted" ? tenantRowOf(transaction, slug) : undefined;
      }
      if (status !== "active") return undefined;
      const deletion = await findProductDeletion(transaction, { product: slug });
      if (deletion === undefined || deletion.purgeDueAt === null) return undefined;
      return { id: deletion.id, service: slug, confirmedAt: deletion.confirmedAt };
    },
  });
  if (confirmation === undefined) {
    return err({ code: "not_found", detail: "No such deletion is waiting for the service." });
  }
  return ok(confirmation);
}

/** The row of a service in the deletion of the transaction's tenant. */
async function tenantRowOf(
  transaction: ITenantTransaction,
  service: string,
): Promise<IDeletionConfirmation | undefined> {
  const rows = await listDeletionConfirmations(transaction);
  return rows.find((row) => row.service === service);
}
