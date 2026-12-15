import {
  defineModule,
  definePlugin,
  type ICreateModuleRoutes,
  type IUsedPlugin,
  type platformCommands,
  type platformHomeWidgets,
  platformNavigationItems,
  platformRoutes,
  usePlugin,
} from "@fundusstack/module-sdk";
import { createPluginRegistry, PluginRegistryProvider } from "@fundusstack/module-sdk/host";
import { createTestPlatform } from "@fundusstack/module-sdk/testing";
import { render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { describe, expect, expectTypeOf, it } from "vitest";
import costs from "./fixtures/costs/module.ts";
import { serverTabs } from "./fixtures/mcpGateway/extensionPoints/serverTabs.ts";
import mcpGateway from "./fixtures/mcpGateway/module.ts";

/** The page of the vault note "Module SDK" that renders the tabs of other modules. */
function ServerPage({ serverId }: { readonly serverId: string }) {
  const tabs = usePlugin(serverTabs);
  return tabs.map(({ key, meta, Component }) => (
    <section key={key} aria-label={meta.label.en}>
      <Component serverId={serverId} />
    </section>
  ));
}

const user = {
  principal: { id: "usr_1", type: "user", displayName: "Ada" },
  tenant: { id: "ten_1", name: "Acme" },
} as const;

describe("the example configuration of the vault note Module SDK", () => {
  it("is typed from its extension points", () => {
    expectTypeOf<IUsedPlugin<typeof serverTabs>["Component"]>().toEqualTypeOf<
      ComponentType<{ serverId: string }>
    >();
    expectTypeOf<IUsedPlugin<typeof serverTabs>["meta"]>().toEqualTypeOf<{
      label: { en: string; de: string };
    }>();
    expectTypeOf<IUsedPlugin<typeof platformRoutes>["load"]>().toEqualTypeOf<
      () => Promise<ICreateModuleRoutes>
    >();
    expectTypeOf<IUsedPlugin<typeof platformNavigationItems>["meta"]["path"]>().toEqualTypeOf<string>();
    expectTypeOf<IUsedPlugin<typeof platformCommands>["meta"]["action"]>().toEqualTypeOf<
      string | undefined
    >();
    expectTypeOf<IUsedPlugin<typeof platformHomeWidgets>["Component"]>().toEqualTypeOf<
      ComponentType<Record<string, never>>
    >();
  });

  it("refuses plugins that do not fit their extension point when it is built", () => {
    const refused = [
      // @ts-expect-error The label is missing.
      definePlugin(serverTabs, { meta: {}, load: () => Promise.resolve(() => null) }),
      definePlugin(serverTabs, {
        meta: { label: { en: "A", de: "A" } },
        // @ts-expect-error The component does not take the props of the extension point.
        load: () => Promise.resolve((props: { id: number }) => props.id),
      }),
      definePlugin(platformNavigationItems, {
        meta: { label: { en: "A", de: "A" }, icon: "a", path: "/" },
        // @ts-expect-error A plugin of a `meta` extension point has no load.
        load: () => Promise.resolve(1),
      }),
      // @ts-expect-error The routes are a function.
      definePlugin(platformRoutes, { load: () => Promise.resolve([]) }),
      // @ts-expect-error The slug is required.
      defineModule({ version: "1.0.0" }),
    ];
    // TypeScript refuses them; at runtime the host does (see checks.test.ts).
    expect(refused).toHaveLength(5);
  });

  it("is registered by the host and renders the plugins of other modules", async () => {
    const registry = createPluginRegistry({
      platformVersion: "0.5.0",
      context: { ...user, permissions: ["mcp-gateway.use", "x-costs.view"] },
    });
    for (const [position, module] of [mcpGateway, costs].entries()) {
      const result = await registry.register({
        module,
        slug: module.slug,
        name: module.slug,
        position,
        platform: createTestPlatform({ module: { slug: module.slug } }).platform,
      });
      expect(result.isOk).toBe(true);
    }
    expect(registry.problems()).toEqual([]);
    // The navigation item needs a permission the user does not have.
    expect(registry.resolve(platformNavigationItems)).toEqual([]);
    expect(registry.resolve(platformRoutes).map(({ module }) => module.slug)).toEqual(["mcp-gateway"]);
    render(
      <PluginRegistryProvider registry={registry}>
        <ServerPage serverId="srv_1" />
      </PluginRegistryProvider>,
    );
    expect(await screen.findByText("Costs of srv_1 by x-costs")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Costs" }).textContent).toBe("Costs of srv_1 by x-costs");
  });
});
