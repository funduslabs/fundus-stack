import type { IExtensionPoint } from "./IExtensionPoint.ts";
import type { ITestPlatform } from "./ITestPlatform.ts";

/** The props of `DevHostPlugins`. */
export interface IDevHostPluginsProps {
  /** The test platform the module is registered in. */
  readonly test: ITestPlatform;
  /** The slug of the module. */
  readonly slug: string;
  /** The extension point whose plugins of the module are shown. */
  readonly extensionPoint: IExtensionPoint;
}
