import type { IComponentExtensionPoint } from "./IComponentExtensionPoint.ts";
import type { IPluginStoryProps } from "./IPluginStoryProps.ts";
import type { ITestPlatform } from "./ITestPlatform.ts";

/** The props of the plugin of a `PluginStory` once its module is registered. */
export interface IRegisteredPluginProps extends IPluginStoryProps<IComponentExtensionPoint> {
  /** The test platform, once the module is registered in it. */
  readonly registered: Promise<ITestPlatform>;
}
