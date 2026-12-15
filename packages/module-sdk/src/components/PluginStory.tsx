import { type JSX, Suspense, use, useState, useSyncExternalStore } from "react";
import type { IExtensionPoint } from "../interfaces/IExtensionPoint.ts";
import type { IPluginStoryProps } from "../interfaces/IPluginStoryProps.ts";
import type { ITestPlatform } from "../interfaces/ITestPlatform.ts";
import { TestPlatformProvider } from "../providers/TestPlatformProvider.tsx";
import { registerForPluginStory } from "../services/registerForPluginStory.ts";

/** An extension point whose plugins are React components. */
type IComponentExtensionPoint = IExtensionPoint & { readonly kind: "component" };

/**
 * Renders one plugin of a module configuration for a `component` extension
 * point, as the owner of the extension point would with `usePlugin`: the
 * module checked and registered in a test platform, the plugin loaded
 * lazily in its error boundary and the platform context of its module, and
 * nothing while the module or the plugin is not enabled.
 *
 * ```tsx
 * export const CostsTab: Story = {
 *   render: () => <PluginStory module={module} extensionPoint={serverTabs} props={{ serverId: "srv_1" }} permissions={["x-costs.view"]} />,
 * };
 * ```
 * @param props The module configuration, the extension point, its props, which plugin and the test platform or its arguments.
 * @returns The plugin, once the module is registered.
 */
export function PluginStory<TPoint extends IComponentExtensionPoint>(
  props: IPluginStoryProps<TPoint>,
): JSX.Element {
  const [registered] = useState(() => registerForPluginStory(props));
  return (
    <Suspense fallback={null}>
      <RegisteredPlugin registered={registered} {...props} />
    </Suspense>
  );
}

/** The props of the plugin once its module is registered. */
interface IRegisteredPluginProps extends IPluginStoryProps<IComponentExtensionPoint> {
  readonly registered: Promise<ITestPlatform>;
}

/** The plugin in the test platform once its module is registered. */
function RegisteredPlugin({ registered, ...props }: IRegisteredPluginProps): JSX.Element {
  const test = use(registered);
  return (
    <TestPlatformProvider platform={test}>
      <Plugin test={test} {...props} />
    </TestPlatformProvider>
  );
}

/** The enabled plugin of the module, updated when the permissions change. */
function Plugin({
  test,
  module,
  extensionPoint,
  index = 0,
  props,
}: IPluginStoryProps<IComponentExtensionPoint> & { readonly test: ITestPlatform }): JSX.Element | null {
  const plugins = useSyncExternalStore(test.registry.subscribe, () => test.registry.resolve(extensionPoint));
  const ownIndex = (module.plugins ?? [])
    .map((plugin, position) => ({ plugin, position }))
    .filter(({ plugin }) => plugin.extensionPoint.id === extensionPoint.id)[index]?.position;
  // The registry keys a plugin by its module and its position in the configuration (toRegisteredModule).
  const Component = plugins.find(({ key }) => key === `${module.slug}:${ownIndex}`)?.Component;
  return Component === undefined ? null : <Component {...props} />;
}
