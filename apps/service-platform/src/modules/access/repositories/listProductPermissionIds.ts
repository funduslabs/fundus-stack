import { and, eq, like } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ProductPrefixInput } from "../interfaces/ProductPrefixInput.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";
import { accessRolePermission } from "../../../tables/accessRolePermission.ts";

/**
 * The ids of the permissions of a product that the transaction's tenant has
 * given to a role or directly to a subject.
 */
export async function listProductPermissionIds(
  transaction: TenantTransaction,
  input: ProductPrefixInput,
): Promise<string[]> {
  const prefix = `${input.product}.%`;
  const inRoles = await transaction.database
    .selectDistinct({ id: accessRolePermission.permissionId })
    .from(accessRolePermission)
    .where(
      and(
        eq(accessRolePermission.tenantId, transaction.tenantId),
        like(accessRolePermission.permissionId, prefix),
      ),
    );
  const direct = await transaction.database
    .selectDistinct({ id: accessAssignment.targetId })
    .from(accessAssignment)
    .where(
      and(
        eq(accessAssignment.tenantId, transaction.tenantId),
        eq(accessAssignment.kind, "permission"),
        like(accessAssignment.targetId, prefix),
      ),
    );
  return [...new Set([...inRoles, ...direct].map((row) => row.id))];
}
