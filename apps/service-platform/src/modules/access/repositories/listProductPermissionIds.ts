import { and, eq, like } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IProductPrefix } from "../interfaces/IProductPrefix.ts";
import { accessAssignment } from "../../../tables/accessAssignment.ts";
import { accessRolePermission } from "../../../tables/accessRolePermission.ts";

/**
 * The ids of the permissions of a product that the transaction's tenant has
 * given to a role or directly to a subject.
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The product whose name prefixes the permission ids.
 * @returns Each such id once, empty when the tenant uses none.
 */
export async function listProductPermissionIds(
  transaction: ITenantTransaction,
  input: IProductPrefix,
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
