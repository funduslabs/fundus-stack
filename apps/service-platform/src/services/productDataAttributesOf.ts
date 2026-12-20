import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import type { IProductDataAttributes } from "../interfaces/IProductDataAttributes.ts";
import type { IProductDeletion } from "../interfaces/IProductDeletion.ts";

/**
 * The attributes of a disabled product whose data waits to be deleted: how
 * far its final deletion is, when the product was disabled, from when the
 * final deletion can start, and, once it started, whether the product still
 * has to confirm it.
 *
 * @param deletion - The pending deletion of the product's data.
 * @returns `dataStatus`, `disabledAt`, `finalDeletionAllowedAt` and, while being deleted, `unconfirmedServices`.
 */
export function productDataAttributesOf(deletion: IProductDeletion): IProductDataAttributes {
  const isBeingDeleted = deletion.purgeDueAt !== null;
  return {
    dataStatus: isBeingDeleted ? "being_deleted" : "kept",
    disabledAt: deletion.disabledAt.toISOString(),
    finalDeletionAllowedAt: new Date(
      deletion.disabledAt.getTime() + usePlatformConfig().durations.deletionPeriod,
    ).toISOString(),
    ...(isBeingDeleted
      ? { unconfirmedServices: deletion.confirmedAt === null ? [deletion.product] : [] }
      : {}),
  };
}
