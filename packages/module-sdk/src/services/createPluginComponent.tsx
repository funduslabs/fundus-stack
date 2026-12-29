import { FundusError } from "@fundusstack/platform-sdk/core";
import { type ComponentType, lazy, type ReactNode, Suspense, useContext } from "react";
import { PluginErrorBoundary } from "../components/PluginErrorBoundary.tsx";
import type { IPluginFallbacks } from "../interfaces/IPluginFallbacks.ts";
import type { Platform } from "../interfaces/Platform.ts";
import { PlatformProvider } from "../PlatformContext.tsx";
import { PlatformRuntimeContext } from "../providers/PlatformRuntimeContext.ts";
import { isComponent } from "./isComponent.ts";

/** The arguments of `createPluginComponent`. */
export interface ICreatePluginComponentArgs {
  /** The `load` of the plugin. */
  readonly load: () => Promise<unknown>;
  /** The platform object of the module the plugin comes from. */
  readonly platform: Platform;
  /** What is shown while it loads and after it failed. */
  readonly fallbacks: IPluginFallbacks;
}

/**
 * The `Component` of a `component` plugin: loads the plugin's component on
 * first render, shows a loading state until then, keeps an error to its own
 * place, reports it as a usage event and renders it in the platform context of its module.
 * @param args The `load` of the plugin, the module's platform object and the fallbacks.
 * @returns A component that takes the props of the extension point.
 */
export function createPluginComponent({
  load,
  platform,
  fallbacks,
}: ICreatePluginComponentArgs): ComponentType<object> {
  const { Loading, Failed } = fallbacks;
  const Loaded = lazy(async () => {
    const component = await load();
    if (!isComponent(component)) {
      return Promise.reject(new FundusError("invalid_config", "The plugin did not load a React component."));
    }
    return { default: component };
  });
  return function PluginComponent(props: object): ReactNode {
    const usage = useContext(PlatformRuntimeContext)?.usage;
    return (
      <PluginErrorBoundary
        fallback={<Failed />}
        onError={(error) => usage?.reportError(platform.module.slug, error)}
      >
        <PlatformProvider platform={platform}>
          <Suspense fallback={<Loading />}>
            <Loaded {...props} />
          </Suspense>
        </PlatformProvider>
      </PluginErrorBoundary>
    );
  };
}
