import { type JSX, type ReactNode, useEffect, useState } from "react";
import { platformHomeWidgets } from "../src/extensionPoints/platformHomeWidgets.ts";
import { usePlugin } from "../src/hooks/usePlugin.ts";
import type { IPluginRegistry } from "../src/interfaces/IPluginRegistry.ts";
import { usePlatform } from "../src/PlatformContext.tsx";
import { PluginRegistryProvider } from "../src/providers/PluginRegistryProvider.tsx";
import { defineExtensionPoint } from "../src/services/defineExtensionPoint.ts";
import { defineModule } from "../src/services/defineModule.ts";
import { definePlugin } from "../src/services/definePlugin.ts";
import { type } from "../src/services/type.ts";
import type { IModule } from "../src/interfaces/IModule.ts";
import type { IType } from "../src/interfaces/IType.ts";
import { serverTabs } from "./fixtures/mcpGateway/extensionPoints/serverTabs.ts";
import { USER } from "./registryHelpers.ts";

/** A `value` extension point of notes that takes one plugin. */
export const formatter: {
  readonly id: "notes.formatter";
  readonly version: 1;
  readonly kind: "value";
  readonly isMultiple: false;
  readonly description: "Formats a note.";
  readonly value: IType<(text: string) => string>;
} = defineExtensionPoint({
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
export function Crashing(): ReactNode {
  throw new Error("broken");
}

/** The home page of the host: every enabled home widget, each in a box named by its key. */
export function Widgets(): ReactNode {
  return usePlugin(platformHomeWidgets).map(({ key, Component }) => (
    <section key={key} aria-label={key}>
      <Component />
    </section>
  ));
}

/** A module with two home widgets, the first of which waits for `load`. */
export const widgets = (slug: string, load: () => Promise<unknown>): IModule =>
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
export const broken: IModule = defineModule({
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

/** The page of mcp-gateway that renders the tabs of other modules, as in the vault note "Module SDK". */
export function ServerPage({ serverId }: { readonly serverId: string }): ReactNode {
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
export function ValuePlugin({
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
