import type { IKnownProduct } from "../interfaces/IKnownProduct.ts";
import type { IPermissionDefinition } from "../interfaces/IPermissionDefinition.ts";
import { PLATFORM_PERMISSIONS } from "../constants/PLATFORM_PERMISSIONS.ts";

/**
 * The whole permission catalogue: the platform's own
 * permissions, then for every product whose manifest the registry knows
 * `<slug>.use` and the permissions the manifest declares, with their
 * English texts and whether only people may hold them.
 *
 * @param registry - The products: `useProductRegistry()`, or those a new schema is composed of.
 * @returns The permissions of the catalogue.
 */
export function catalogPermissions(registry: {
  readonly products: readonly IKnownProduct[];
}): IPermissionDefinition[] {
  const platform = PLATFORM_PERMISSIONS.map((permission) => ({ ...permission, namespace: "platform" }));
  const products = registry.products.flatMap((product): IPermissionDefinition[] => {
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
