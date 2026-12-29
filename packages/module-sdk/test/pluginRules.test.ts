import {
  defineExtensionPoint,
  defineModule,
  definePlugin,
  type IExtensionPoint,
  localizedText,
  platformNavigationItems,
  platformRoutes,
  type,
} from "@fundusstack/module-sdk";
import { createPluginRegistry, PLATFORM_EXTENSION_POINTS } from "@fundusstack/module-sdk/host";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { register, testRegistry, USER } from "./registryHelpers.ts";

const label = z.object({ label: localizedText });
const tabsV1 = defineExtensionPoint({
  id: "notes.tabs",
  version: 1,
  kind: "meta",
  isMultiple: true,
  description: "Tabs.",
  meta: label,
});
const tabsV2 = defineExtensionPoint({
  id: "notes.tabs",
  version: 2,
  kind: "meta",
  isMultiple: true,
  description: "Tabs.",
  meta: label,
});
const exporter = defineExtensionPoint({
  id: "notes.exporter",
  version: 1,
  kind: "value",
  isMultiple: false,
  description: "Exports a note.",
  value: type<(text: string) => string>(),
});
const owner = (extensionPoints: readonly IExtensionPoint[]) =>
  defineModule({ slug: "notes", version: "1.0.0", platform: "^3", extensionPoints });
const text = (en: string) => ({ label: { en, de: en } });

/** A navigation item with this label. */
const navigationItem = (label: string) =>
  definePlugin(platformNavigationItems, { meta: { ...text(label), icon: "list", path: "/" } });

/** A module with navigation items of these orders. */
const navigationModule = (slug: string, orders: readonly number[]) =>
  defineModule({
    slug,
    version: "1.0.0",
    platform: "^3",
    plugins: orders.map((order, index) =>
      definePlugin(platformNavigationItems, {
        order,
        meta: { label: { en: `${slug}${index}`, de: "-" }, icon: "i", path: "/" },
      }),
    ),
  });

describe("plugins and extension points", () => {
  it("keeps every module when some register while the plugins of others are checked", async () => {
    // The host's definition of `notes.tabs` takes a moment to check a plugin.
    const meta = label.refine(() => new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 20)));
    const slowTabs = defineExtensionPoint({ ...tabsV1, meta });
    const registry = createPluginRegistry({
      platformVersion: "3.2.1",
      context: { ...USER, permissions: [] },
      extensionPoints: [slowTabs],
    });
    const add = (slug: string, position: number) => {
      const plugins = [definePlugin(tabsV1, { meta: text(slug) })];
      return register(registry, defineModule({ slug, version: "1.0.0", platform: "^3", plugins }), {
        position,
      });
    };
    const first = add("x-first", 0);
    const second = add("x-second", 1);
    await first;
    await Promise.all([second, add("x-third", 2)]);
    const slugs = registry.resolve(tabsV1).map(({ module }) => module.slug);
    expect(slugs).toEqual(["x-first", "x-second", "x-third"]);
  });

  it("the host offers platform.routes, platform.navigation.items, the command menu, the home widgets, the organization pages, the organization settings sections, the URL sources, the tours, the help, the receivers of usage events, the questions after the sign-in and the sections of the profile", () => {
    expect(PLATFORM_EXTENSION_POINTS.map(({ id, kind, isMultiple }) => ({ id, kind, isMultiple }))).toEqual([
      { id: "platform.routes", kind: "value", isMultiple: true },
      { id: "platform.navigation.items", kind: "meta", isMultiple: true },
      { id: "platform.command-menu.commands", kind: "meta", isMultiple: true },
      { id: "platform.home.widgets", kind: "component", isMultiple: true },
      { id: "platform.organization.pages", kind: "component", isMultiple: true },
      { id: "platform.organization-settings.sections", kind: "component", isMultiple: true },
      { id: "platform.url-sources", kind: "value", isMultiple: true },
      { id: "platform.tours", kind: "meta", isMultiple: true },
      { id: "platform.support", kind: "component", isMultiple: false },
      { id: "platform.usage-receivers", kind: "value", isMultiple: true },
      { id: "platform.sign-in-questions", kind: "component", isMultiple: true },
      { id: "platform.account.sections", kind: "component", isMultiple: true },
    ]);
  });

  it("plugin ignored with a warning: its version of the extension point is not offered", async () => {
    const registry = testRegistry();
    await register(registry, owner([tabsV2]));
    const result = await register(
      registry,
      defineModule({
        slug: "x-old",
        version: "1.0.0",
        platform: "^3",
        plugins: [definePlugin(tabsV1, { meta: text("Old") }), definePlugin(tabsV2, { meta: text("New") })],
      }),
      { position: 1 },
    );
    expect(result.isOk).toBe(true);
    expect(registry.resolve(tabsV1)).toEqual([]);
    expect(registry.resolve(tabsV2).map(({ meta }) => meta)).toEqual([text("New")]);
    expect(registry.problems()).toEqual([
      {
        kind: "plugin_ignored",
        modules: ["x-old"],
        extensionPoint: { id: "notes.tabs", version: 1 },
        reason: "x-old: a plugin for version 1 of notes.tabs, which is not offered",
      },
    ]);
  });

  it("plugin ignored without a warning: nobody offers its extension point, for example a disabled owner", async () => {
    const registry = testRegistry();
    await register(
      registry,
      defineModule({ ...owner([tabsV1]), isEnabled: ({ permissions }) => permissions.has("notes.use") }),
    );
    await register(
      registry,
      defineModule({
        slug: "x-tab",
        version: "1.0.0",
        platform: "^3",
        plugins: [definePlugin(tabsV1, { meta: text("Tab") })],
      }),
      { position: 1 },
    );
    expect(registry.resolve(tabsV1)).toEqual([]);
    expect(registry.problems()).toEqual([]);
    registry.setContext({ ...USER, permissions: ["notes.use"] });
    expect(registry.resolve(tabsV1).map(({ module }) => module)).toEqual([
      { slug: "x-tab", name: "Module x-tab" },
    ]);
  });

  it("first plugin used: an extension point for exactly one plugin uses the first enabled plugin in registration order", async () => {
    const registry = testRegistry(["x-b.use"]);
    // The lower `order` of x-c does not matter: one-plugin extension points use registration order.
    const orders: Record<string, number> = { "x-a": -20, "x-b": 10, "x-c": -10 };
    const exporterOf = (slug: string, isEnabled?: boolean) =>
      defineModule({
        slug,
        version: "1.0.0",
        platform: "^3",
        plugins: [
          definePlugin(exporter, {
            order: orders[slug] ?? 0,
            isEnabled: ({ permissions }) => isEnabled ?? permissions.has(`${slug}.use`),
            load: () => Promise.resolve((note: string) => `${slug}:${note}`),
          }),
        ],
      });
    // Registered in another order than they finished loading: the position decides.
    await register(registry, exporterOf("x-c", true), { position: 3 });
    await register(registry, exporterOf("x-b"), { position: 2 });
    await register(registry, exporterOf("x-a", false), { position: 1 });
    await register(registry, owner([exporter]), { position: 0 });
    const [used, ...others] = registry.resolve(exporter);
    expect(others).toEqual([]);
    expect(used?.module.slug).toBe("x-b");
    expect(await used?.load?.()).toBeTypeOf("function");
    expect(registry.problems()).toEqual([
      {
        kind: "first_plugin_used",
        modules: ["x-b", "x-c"],
        extensionPoint: { id: "notes.exporter", version: 1 },
        reason: "notes.exporter takes one plugin: plugin 0 of x-b is used, plugin 0 of x-c is not",
      },
    ]);
    registry.setContext({ ...USER, permissions: [] });
    expect(registry.resolve(exporter).map(({ module }) => module.slug)).toEqual(["x-c"]);
    expect(registry.problems()).toEqual([]);
  });

  it("sorts plugins by order, then by the registration order of their modules, then by their position in the configuration", async () => {
    const registry = testRegistry();
    await register(registry, navigationModule("x-second", [0, -1, 5]), { position: 2 });
    await register(registry, navigationModule("x-first", [0, 5]), { position: 1 });
    expect(
      registry
        .resolve(platformNavigationItems)
        .map(({ meta }) => (meta as { label: { en: string } }).label.en),
    ).toEqual(["x-second1", "x-first0", "x-second0", "x-first1", "x-second2"]);
    expect(registry.resolve(platformNavigationItems).map(({ key }) => key)).toEqual([
      "x-second:1",
      "x-first:0",
      "x-second:0",
      "x-first:1",
      "x-second:2",
    ]);
  });

  it("runs isEnabled again when the permissions change and tells its subscribers", async () => {
    const registry = createPluginRegistry({
      platformVersion: "3.2.1",
      context: { ...USER, permissions: [] },
      extensionPoints: [platformNavigationItems],
    });
    const plugin = definePlugin(platformNavigationItems, {
      meta: { ...text("Items"), icon: "list", path: "/items" },
      isEnabled: ({ permissions }) => permissions.has("notes.use"),
    });
    await register(
      registry,
      defineModule({ slug: "notes", version: "1.0.0", platform: "^3", plugins: [plugin] }),
    );
    const listener = vi.fn<() => void>();
    const unsubscribe = registry.subscribe(listener);
    const before = registry.resolve(platformNavigationItems);
    expect(before).toEqual([]);
    expect(registry.resolve(platformNavigationItems)).toBe(before);
    registry.setContext({ ...USER, permissions: ["notes.use"] });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(registry.resolve(platformNavigationItems)).toHaveLength(1);
    unsubscribe();
    registry.setContext({ ...USER, permissions: [] });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(registry.resolve(platformNavigationItems)).toEqual([]);
  });

  it("runs isEnabled again for a module whose check ended after the permissions changed", async () => {
    const registry = testRegistry();
    const plugin = definePlugin(platformNavigationItems, {
      meta: { ...text("Items"), icon: "list", path: "/items" },
      isEnabled: ({ permissions }) => permissions.has("notes.use"),
    });
    const registering = register(
      registry,
      defineModule({ slug: "notes", version: "1.0.0", platform: "^3", plugins: [plugin] }),
    );
    registry.setContext({ ...USER, permissions: ["notes.use"] });
    expect((await registering).isOk).toBe(true);
    expect(registry.resolve(platformNavigationItems)).toHaveLength(1);
  });

  it("first plugin used: one module with two plugins for an extension point that takes one", async () => {
    const registry = testRegistry();
    const exporterPlugin = (order: number) =>
      definePlugin(exporter, { order, load: () => Promise.resolve((note: string) => note) });
    await register(registry, owner([exporter]));
    await register(
      registry,
      defineModule({
        slug: "x-two",
        version: "1.0.0",
        platform: "^3",
        plugins: [exporterPlugin(5), exporterPlugin(-5)],
      }),
      { position: 1 },
    );
    expect(registry.resolve(exporter).map(({ key }) => key)).toEqual(["x-two:0"]);
    expect(registry.problems()).toEqual([
      {
        kind: "first_plugin_used",
        modules: ["x-two"],
        extensionPoint: { id: "notes.exporter", version: 1 },
        reason: "notes.exporter takes one plugin: plugin 0 of x-two is used, plugin 1 of x-two is not",
      },
    ]);
  });

  it("plugin ignored: a module redefines platform.routes with another kind", async () => {
    const registry = testRegistry();
    const fakeRoutes = defineExtensionPoint({
      id: "platform.routes",
      version: 1,
      kind: "component",
      isMultiple: true,
      description: "Not the host's.",
    });
    const result = await register(
      registry,
      defineModule({
        slug: "x-fake",
        version: "1.0.0",
        platform: "^3",
        plugins: [definePlugin(fakeRoutes, { load: () => Promise.resolve(() => null) })],
      }),
    );
    expect(result.isOk).toBe(true);
    expect(registry.resolve(platformRoutes)).toEqual([]);
    expect(registry.problems()).toEqual([
      {
        kind: "plugin_ignored",
        modules: ["x-fake"],
        extensionPoint: { id: "platform.routes", version: 1 },
        reason:
          "x-fake: a plugin of version 1 of platform.routes was built for kind component, several plugins; the owner offers kind value, several plugins",
      },
    ]);
  });

  it("plugin ignored: a navigation item without label passes a loose copy of the schema, not the host's", async () => {
    const registry = testRegistry();
    const looseNavigation = defineExtensionPoint({
      id: "platform.navigation.items",
      version: 1,
      kind: "meta",
      isMultiple: true,
      description: "A loose copy.",
      meta: z.object({ path: z.string() }),
    });
    await register(
      registry,
      defineModule({
        slug: "x-loose",
        version: "1.0.0",
        platform: "^3",
        plugins: [definePlugin(looseNavigation, { meta: { path: "/items" } }), navigationItem("Kept")],
      }),
    );
    expect(registry.resolve(platformNavigationItems).map(({ key }) => key)).toEqual(["x-loose:1"]);
    expect(registry.problems()).toMatchObject([
      {
        kind: "plugin_ignored",
        modules: ["x-loose"],
        extensionPoint: { id: "platform.navigation.items", version: 1 },
        reason: expect.stringMatching(
          /^x-loose: the meta of a plugin of platform.navigation.items does not fit its schema/,
        ),
      },
    ]);
  });

  it("plugin ignored: a plugin of a module's extension point is checked against the owner once the owner is registered", async () => {
    const registry = testRegistry();
    const strictTabs = defineExtensionPoint({
      ...tabsV1,
      meta: z.object({ label: localizedText, icon: z.string() }),
    });
    const multipleExporter = defineExtensionPoint({ ...exporter, isMultiple: true });
    // Fields the copy of the extension point does not know yet, but the owner does.
    const withIcon = { ...text("Icon"), icon: "star" };
    await register(
      registry,
      defineModule({
        slug: "x-early",
        version: "1.0.0",
        platform: "^3",
        plugins: [
          definePlugin(tabsV1, { meta: text("No icon") }),
          definePlugin(multipleExporter, { load: () => Promise.resolve((note: string) => note) }),
          definePlugin(tabsV1, { meta: withIcon }),
        ],
      }),
      { position: 1 },
    );
    expect(registry.problems()).toEqual([]);
    await register(registry, owner([strictTabs, exporter]), { position: 0 });
    expect(registry.resolve(strictTabs).map(({ key, meta }) => ({ key, meta }))).toEqual([
      { key: "x-early:2", meta: { ...text("Icon"), icon: "star" } },
    ]);
    expect(registry.resolve(exporter)).toEqual([]);
    expect(registry.problems().map(({ kind, reason }) => ({ kind, reason }))).toEqual([
      {
        kind: "plugin_ignored",
        reason: expect.stringMatching(/^x-early: the meta of a plugin of notes.tabs does not fit its schema/),
      },
      {
        kind: "plugin_ignored",
        reason:
          "x-early: a plugin of version 1 of notes.exporter was built for kind value, several plugins; the owner offers kind value, one plugin",
      },
    ]);
  });
});
