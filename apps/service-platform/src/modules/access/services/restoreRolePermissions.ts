import type { IRelationship } from "@fundusstack/server-sdk/spicedb";
import type { ITransaction } from "../../../interfaces/ITransaction.ts";
import { catalogPermissions } from "../../../services/catalogPermissions.ts";
import { peopleOnlyPermissionIds } from "../../../services/peopleOnlyPermissionIds.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { findRolePermissionIds } from "../../../repositories/findRolePermissionIds.ts";
import { lockQueuedRelationships } from "../../../repositories/lockQueuedRelationships.ts";
import { listDeadRelationshipUpdates } from "../repositories/listDeadRelationshipUpdates.ts";
import { toRolePermissionUpdates } from "./toRolePermissionUpdates.ts";
import { useProductRegistry } from "../../../clients/useProductRegistry.ts";

/**
 * Queues again the permissions of roles whose relationship changes the
 * outbox gave up (`dead`), in the transaction of their tenant. The dead
 * messages only name the relationships; whether each is written or deleted
 * follows from the stored permissions of the role, so a permission that was
 * taken from the role since does not come back, and one whose removal was
 * given up goes. The messages stay for inspection, so every start does this
 * again, which changes nothing. Permissions that are not in the catalogue
 * have no relation in the schema and are left out.
 *
 * @param input - The transaction of the tenant, which writes to the outbox.
 */
export async function restoreRolePermissions(input: ITransaction): Promise<void> {
  const { transaction } = input;
  const dead = (await listDeadRelationshipUpdates(transaction))
    .map((update) => update.relationship)
    .filter(({ resource }) => resource.type === "role");
  if (dead.length === 0) return;
  const deadKeys = new Set(dead.map(keyOf));
  const roleIds = [...new Set(dead.map(({ resource }) => resource.id))];
  await lockQueuedRelationships(transaction);
  const stored = await findRolePermissionIds(transaction, { roleIds });
  const catalogue = catalogPermissions(useProductRegistry()).map((permission) => permission.id);
  const peopleOnlyIds = peopleOnlyPermissionIds(useProductRegistry());
  for (const roleId of roleIds) {
    const held = new Set(stored.get(roleId));
    const of = (permissionIds: readonly string[], operation: "touch" | "delete") =>
      toRolePermissionUpdates({
        tenantId: transaction.tenantId,
        roleId,
        permissionIds,
        peopleOnlyIds,
        operation,
      });
    const updates = [
      ...of(
        catalogue.filter((id) => held.has(id)),
        "touch",
      ),
      ...of(
        catalogue.filter((id) => !held.has(id)),
        "delete",
      ),
    ].filter((update) => deadKeys.has(keyOf(update.relationship)));
    await enqueueRelationshipWrite(transaction, { resource: { type: "role", id: roleId }, updates });
  }
}

/** The relationship of a role as text, to find it again. */
function keyOf({ resource, relation, subject }: IRelationship): string {
  return `${resource.type}:${resource.id}#${relation}@${subject.type}:${subject.id}`;
}
