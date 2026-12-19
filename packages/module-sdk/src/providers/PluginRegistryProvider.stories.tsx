import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, type ReactNode, useEffect, useState } from "react";
import costs from "../../test/fixtures/costs/module.ts";
import { serverTabs } from "../../test/fixtures/mcpGateway/extensionPoints/serverTabs.ts";
import mcpGateway from "../../test/fixtures/mcpGateway/module.ts";
import { register, testRegistry, USER } from "../../test/registryHelpers.ts";
import { platformHomeWidgets } from "../extensionPoints/platformHomeWidgets.ts";
import { usePlugin } from "../hooks/usePlugin.ts";
import type { IPluginRegistry } from "../interfaces/IPluginRegistry.ts";
import { usePlatform } from "../PlatformContext.tsx";
import { createPluginRegistry } from "../services/createPluginRegistry.ts";
import { createTestPlatform } from "../services/createTestPlatform.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { defineModule } from "../services/defineModule.ts";
import { definePlugin } from "../services/definePlugin.ts";
import { type } from "../services/type.ts";
import { PluginRegistryProvider } from "./PluginRegistryProvider.tsx";

/** A `value` extension point of notes that takes one plugin. */
const formatter = defineExtensionPoint({
  id: "notes.formatter",
  version: 1,
  kind: "value",
  isMultiple: false,
  description: "Formats a note.",
  value: type<(text: string) => string>(),
});

/** A home widget that shows the module it runs in. */
function Widget(): JSX.Element {
  return <p>{`Widget of ${usePlatform().module.slug}`}</p>;
}

/** A home widget that fails to render. */
function Crashing(): ReactNode {
  throw new Error("broken");
}

/** The home page of the host: every enabled home widget, each in a box named by its key. */
function Widgets(): ReactNode {
  return usePlugin(platformHomeWidgets).map(({ key, Component }) => (
    <section key={key} aria-label={key}>
      <Component />
    </section>
  ));
}

/** A module with two home widgets, the first of which waits for `load`. */
const widgets = (slug: string, load: () => Promise<unknown>) =>
  defineModule({
    slug,
    version: "1.0.0",
    platform: "^3",
    // A module built without types may load anything.
    plugins: [
      definePlugin(platformHomeWidgets, { load: () => load().then(() => Widget) }),
      definePlugin(platformHomeWidgets, { load: () => Promise.resolve(Widget) }),
    ],
  });

/** A module whose home widgets throw, fail to load and load no component. */
const broken = defineModule({
  slug: "x-broken",
  version: "1.0.0",
  platform: "^3",
  plugins: [
    definePlugin(platformHomeWidgets, { load: () => Promise.resolve(Crashing) }),
    definePlugin(platformHomeWidgets, { load: () => Promise.reject(new Error("unreachable")) }),
    definePlugin(platformHomeWidgets, {
      // A module bundle can load anything: JSON.parse gives an object the types don't know.
      load: () => Promise.resolve(Widget).then(() => JSON.parse('{ "notAComponent": true }')),
    }),
  ],
});

/** The home widgets, with a button that lets the widget of notes finish loading. */
function LoadingWidgets({
  registry,
  finish,
}: {
  readonly registry: IPluginRegistry;
  readonly finish: () => void;
}): JSX.Element {
  return (
    <>
      <button type="button" onClick={finish}>
        Finish loading notes
      </button>
      <PluginRegistryProvider registry={registry}>
        <Widgets />
      </PluginRegistryProvider>
    </>
  );
}

/** The page of mcp-gateway that renders the tabs of other modules, as in the vault note "Module SDK". */
function ServerPage({ serverId }: { readonly serverId: string }): ReactNode {
  const tabs = usePlugin(serverTabs);
  return tabs.map(({ key, meta, Component }) => (
    <section key={key} aria-label={meta.label.en}>
      <Component serverId={serverId} />
    </section>
  ));
}

/** The formatter of notes, applied to "note" once it is loaded. */
function Formatted(): JSX.Element {
  const plugin = usePlugin(formatter);
  // What the plugin formatted, kept with the plugin, so a plugin that replaced it shows "loading".
  const [formatted, setFormatted] = useState<{ readonly of: unknown; readonly text: string }>();
  useEffect(() => {
    let isCurrent = true;
    void plugin?.load().then((format) => {
      if (isCurrent) setFormatted({ of: plugin, text: format("note") });
    });
    return () => {
      isCurrent = false;
    };
  }, [plugin]);
  const text = formatted?.of === plugin ? formatted?.text : undefined;
  return <p>{plugin === undefined ? "No formatter" : `${plugin.module.name}: ${text ?? "loading"}`}</p>;
}

/** The formatter with the permissions of the args, applied as they change. */
function ValuePlugin({
  registry,
  permissions,
}: {
  readonly registry: IPluginRegistry;
  readonly permissions: readonly string[];
}): JSX.Element {
  useEffect(() => registry.setContext({ ...USER, permissions }), [registry, permissions]);
  return (
    <PluginRegistryProvider registry={registry}>
      <Formatted />
    </PluginRegistryProvider>
  );
}

/** What the loaders of the stories give their render. */
interface ILoaded {
  readonly registry: IPluginRegistry;
  readonly finish: () => void;
}

const meta: Meta<{ permissions: readonly string[] }> = {
  title: "Host/PluginRegistryProvider",
  args: { permissions: [] },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Component plugins in their loading state, their error boundary and the platform context of their module. */
export const LoadingAndFailedPlugins: IStory = {
  loaders: [
    async (): Promise<ILoaded> => {
      const registry = testRegistry();
      let finish = () => {};
      const pending = new Promise<void>((resolve) => (finish = resolve));
      await register(
        registry,
        widgets("notes", () => pending),
        { position: 0 },
      );
      await register(
        registry,
        widgets("x-crash", () => Promise.resolve()),
        { position: 1 },
      );
      await register(registry, broken, { position: 2 });
      return { registry, finish };
    },
  ],
  render: (_args, { loaded }) => <LoadingWidgets registry={loaded["registry"]} finish={loaded["finish"]} />,
};

/** A plugin that failed, with the host's fallback in its place. */
export const HostFallbacks: IStory = {
  loaders: [
    async () => {
      const registry = createPluginRegistry({
        platformVersion: "3.2.1",
        context: { ...USER, permissions: [] },
        fallbacks: { Failed: () => <p>Failed</p> },
      });
      await register(
        registry,
        defineModule({
          slug: "x-broken",
          version: "1.0.0",
          platform: "^3",
          plugins: [definePlugin(platformHomeWidgets, { load: () => Promise.resolve(Crashing) })],
        }),
      );
      return { registry };
    },
  ],
  render: (_args, { loaded }) => (
    <PluginRegistryProvider registry={loaded["registry"]}>
      <Widgets />
    </PluginRegistryProvider>
  ),
};

/** The example configuration of the vault note "Module SDK": x-costs adds a tab to the page of mcp-gateway. */
export const PluginsOfOtherModules: IStory = {
  loaders: [
    async () => {
      const registry = createPluginRegistry({
        platformVersion: "0.5.0",
        context: { ...USER, permissions: ["mcp-gateway.use", "x-costs.view"] },
      });
      for (const [position, module] of [mcpGateway, costs].entries()) {
        await registry.register({
          module,
          slug: module.slug,
          name: module.slug,
          position,
          platform: createTestPlatform({ module: { slug: module.slug } }).platform,
        });
      }
      return { registry };
    },
  ],
  render: (_args, { loaded }) => (
    <PluginRegistryProvider registry={loaded["registry"]}>
      <ServerPage serverId="srv_1" />
    </PluginRegistryProvider>
  ),
};

/** A value plugin that x-upper enables only with its permission. */
export const ValuePluginOfAPermission: IStory = {
  loaders: [
    async () => {
      const registry = testRegistry();
      await register(
        registry,
        defineModule({ slug: "notes", version: "1.0.0", platform: "^3", extensionPoints: [formatter] }),
      );
      await register(
        registry,
        defineModule({
          slug: "x-upper",
          version: "1.0.0",
          platform: "^3",
          plugins: [
            definePlugin(formatter, {
              isEnabled: ({ permissions }) => permissions.has("x-upper.use"),
              load: () => Promise.resolve((text: string) => text.toUpperCase()),
            }),
          ],
        }),
        { position: 1 },
      );
      return { registry };
    },
  ],
  render: ({ permissions }, { loaded }) => (
    <ValuePlugin registry={loaded["registry"]} permissions={permissions} />
  ),
};
