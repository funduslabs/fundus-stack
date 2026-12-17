import { and, eq, like } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ProductPrefixInput } from "../interfaces/ProductPrefixInput.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";
import { accessRolePermission } from "../../../tables/accessRolePermission.ts";

/**
 * Takes every permission of a product out of the roles of the transaction's
 * tenant and from every subject it was given to directly.
 */
export async function deleteProductPermissionRows(
  transaction: TenantTransaction,
  input: ProductPrefixInput,
): Promise<void> {
  const prefix = `${input.product}.%`;
  await transaction.database
    .delete(accessRolePermission)
    .where(
      and(
        eq(accessRolePermission.tenantId, transaction.tenantId),
        like(accessRolePermission.permissionId, prefix),
      ),
    );
  await transaction.database
    .delete(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        eq(accessAssignment.kind, "permission"),
        like(accessAssignment.targetId, prefix),
      ),
    );
}
