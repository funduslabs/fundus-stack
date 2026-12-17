import type { RegistryContext } from "../interfaces/RegistryContext.ts";
import type { PermissionDefinition } from "../interfaces/PermissionDefinition.ts";
import { platformPermissions } from "../constants/platformPermissions.ts";

/**
 * The whole permission catalogue (ADR G-0012 §6.6): the platform's own
 * permissions, then for every product whose manifest the registry knows
 * `<slug>.use` and the permissions the manifest declares, with their
 * English texts and whether only people may hold them.
 */
export function catalogPermissions(context: RegistryContext): PermissionDefinition[] {
  const platform = platformPermissions.map((permission) => ({ ...permission, namespace: "platform" }));
  const products = context.registry.products.flatMap((product): PermissionDefinition[] => {
    const manifest = product.manifest;
    if (manifest === undefined) return [];
    return [
      {
        id: `${product.slug}.use`,
        name: `Use ${manifest.name.en}`,
        description: `Use ${manifest.name.en}.`,
        namespace: product.slug,
        product: product.slug,
        roles: [],
      },
      ...manifest.permissions.map((permission) => ({
        id: `${product.slug}.${permission.name}`,
        name: permission.title.en,
        description: permission.description.en,
        namespace: product.slug,
        product: product.slug,
        ...(permission.isPeopleOnly ? { isPeopleOnly: true } : {}),
        roles: [],
      })),
    ];
  });
  return [...platform, ...products];
}
