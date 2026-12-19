import type { IPermissionDefinition } from "../interfaces/IPermissionDefinition.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { listCustomerServiceManifests } from "../repositories/listCustomerServiceManifests.ts";

/**
 * The permissions the manifests of the customer services of the
 * transaction's tenant declare (`Authorisation.md`, Permissions of
 * customers), `<slug>.<name>` with their English texts. They belong to this
 * tenant alone, and no customer service has `<slug>.use`.
 */
export async function customerPermissionsOf(
  transaction: ITenantTransaction,
): Promise<IPermissionDefinition[]> {
  const services = await listCustomerServiceManifests(transaction);
  return services.flatMap(({ slug, manifest }) =>
    manifest.permissions.map((permission) => ({
      id: `${slug}.${permission.name}`,
      name: permission.title.en,
      description: permission.description.en,
      namespace: slug,
      roles: [],
    })),
  );
}
