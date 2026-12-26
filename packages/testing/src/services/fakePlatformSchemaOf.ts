import { composeSchema } from "@fundusstack/server-sdk/spicedb";
import type { IFundusManifest } from "@fundusstack/platform-sdk/manifest";
import { PLATFORM_PERMISSIONS } from "../constants/PLATFORM_PERMISSIONS.ts";

/**
 * The SpiceDB schema of the fake platform: the base schema with the
 * platform's permissions, the product's permissions and its fragment.
 *
 * @param manifest - The validated manifest of the product.
 * @param namespace - The namespace of the product's definitions.
 * @returns The schema to write.
 */
export function fakePlatformSchemaOf(manifest: IFundusManifest, namespace: string): string {
  return composeSchema({
    permissions: [
      ...PLATFORM_PERMISSIONS.map((id) => ({ id, namespace: "platform" })),
      ...["use", ...manifest.permissions.map((permission) => permission.name)].map((name) => ({
        id: `${manifest.slug}.${name}`,
        namespace: manifest.slug,
      })),
    ],
    products: [{ namespace, fragment: manifest.schema }],
  });
}
