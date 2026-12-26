import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IModule } from "@fundusstack/module-sdk";
import {
  createPluginRegistry,
  type IPluginProblem,
  type IPluginRegistry,
} from "@fundusstack/module-sdk/host";
import { createTestPlatform } from "@fundusstack/module-sdk/testing";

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
  module: unknown,
  options: { position?: number; slug?: string } = {},
): Promise<IResult<IModule, IPluginProblem>> {
  const slug =
    options.slug ??
    (typeof module === "object" && module !== null && "slug" in module ? String(module.slug) : "x-unknown");
  return registry.register({
    module,
    slug,
    name: `Module ${slug}`,
    position: options.position ?? 0,
    platform: createTestPlatform({ module: { slug } }).platform,
  });
}
