import type { IModule } from "@funduslabs/module-sdk";
import { createPluginRegistry, type IPluginRegistry } from "@funduslabs/module-sdk/host";
import { createTestPlatform } from "@funduslabs/module-sdk/testing";

/** The signed-in user of the tests. */
export const USER = {
  principal: { id: "usr_1", type: "user", displayName: "Ada" },
  tenant: { id: "ten_1", name: "Acme" },
} as const;

/** A registry of platform version 3.2.1 for a user with `permissions`. */
export function testRegistry(permissions: readonly string[] = []): IPluginRegistry {
  return createPluginRegistry({ platformVersion: "3.2.1", context: { ...USER, permissions } });
}

/** Registers `module` under its own slug, or `slug`, at `position`. */
export function register(
  registry: IPluginRegistry,
  module: IModule | unknown,
  options: { position?: number; slug?: string } = {},
) {
  const slug =
    options.slug ??
    (typeof module === "object" && module !== null && "slug" in module ? String(module.slug) : "x-unknown");
  return registry.register({
    module,
    slug,
    name: `Module ${slug}`,
    position: options.position ?? 0,
    platform: createTestPlatform({ product: { slug } }).platform,
  });
}
