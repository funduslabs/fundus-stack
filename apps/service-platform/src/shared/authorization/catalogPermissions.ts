import type { RegistryContext } from "../products/index.ts";
import type { PermissionDefinition } from "./interfaces/PermissionDefinition.ts";
import { platformPermissions } from "./platformPermissions.ts";

/**
 * The whole permission catalogue (ADR G-0012 §6.6): the platform's own
 * permissions, then for every product whose manifest the registry knows
 * `<namespace>.use` and the permissions the manifest declares, with their
 * English texts.
 */
export function catalogPermissions(context: RegistryContext): PermissionDefinition[] {
  const platform = platformPermissions.map((permission) => ({ ...permission, namespace: "platform" }));
  const products = context.registry.products.flatMap((product): PermissionDefinition[] => {
    const manifest = product.manifest;
    if (manifest === undefined) return [];
    return [
      {
        id: `${product.namespace}.use`,
        name: `Use ${manifest.name.en}`,
        description: `Use ${manifest.name.en}.`,
        namespace: product.namespace,
        product: product.slug,
        roles: [],
      },
      ...manifest.permissions.map((permission) => ({
        id: `${product.namespace}.${permission.name}`,
        name: permission.label.en,
        description: permission.description.en,
        namespace: product.namespace,
        product: product.slug,
        roles: [],
      })),
    ];
  });
  return [...platform, ...products];
}
