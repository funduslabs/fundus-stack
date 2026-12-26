import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { findCatalogPermission } from "../../../services/findCatalogPermission.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { findEnabledProduct } from "../../../repositories/findEnabledProduct.ts";

/**
 * Refuses with `409` `product_not_enabled` when one of the permissions to
 * give belongs to a product that is not enabled for the organization. The
 * permissions of a product that is enabled again later are given then. Reads
 * in the caller's transaction, which already holds a connection of the pool.
 *
 * @param transaction - The open transaction of the organization.
 * @param permissionIds - The permissions to give.
 * @returns Nothing, or the refusal.
 */
export async function assertProductsEnabled(
  transaction: ITenantTransaction,
  permissionIds: readonly string[],
): Promise<IResult<void, IRequestError>> {
  const products = new Set(permissionIds.flatMap((id) => findCatalogPermission(id)?.product ?? []));
  for (const product of products) {
    if ((await findEnabledProduct(transaction, { product })) === undefined) {
      return err({ code: "product_not_enabled", detail: `The product ${product} is not enabled.` });
    }
  }
  return ok(undefined);
}
