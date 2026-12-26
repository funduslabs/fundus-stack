import type { Meta, StoryObj } from "@storybook/react-vite";
import costs from "../../test/fixtures/costs/module.ts";
import mcpGateway from "../../test/fixtures/mcpGateway/module.ts";
import { register, testRegistry, USER } from "../../test/registryHelpers.ts";
import {
  broken,
  Crashing,
  formatter,
  ServerPage,
  ValuePlugin,
  Widgets,
  widgets,
} from "../../test/registryStoryComponents.tsx";
import { platformHomeWidgets } from "../extensionPoints/platformHomeWidgets.ts";
import type { IPluginRegistry } from "../interfaces/IPluginRegistry.ts";
import type { JSX } from "react";
import { createPluginRegistry } from "../services/createPluginRegistry.ts";
import { createTestPlatform } from "../services/createTestPlatform.ts";
import { defineModule } from "../services/defineModule.ts";
import { definePlugin } from "../services/definePlugin.ts";
import { PluginRegistryProvider } from "./PluginRegistryProvider.tsx";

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

/** What the loaders of the stories give their render. */
interface ILoaded {
  readonly registry: IPluginRegistry;
  readonly finish: () => void;
}

const meta: Meta<{ permissions: readonly string[] }> = {
  title: "Host/PluginRegistryProvider",
  parameters: { layout: "padded" },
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
