import type { ICreateTestPlatformArgs } from "./ICreateTestPlatformArgs.ts";
import type { IExtensionPoint } from "./IExtensionPoint.ts";
import type { IModule } from "./IModule.ts";
import type { IPropsOf } from "./IPropsOf.ts";
import type { ITestPlatform } from "./ITestPlatform.ts";

/** The props of `PluginStory` for a plugin of the `component` extension point `TPoint`. */
export interface IPluginStoryProps<
  TPoint extends IExtensionPoint & { readonly kind: "component" },
> extends Omit<ICreateTestPlatformArgs, "module"> {
  /** The module configuration, the default export of the module's `./module`. */
  readonly module: IModule;
  /** The extension point; offered as if its owner were registered, unless the module or the host offers it. */
  readonly extensionPoint: TPoint;
  /** The props the owner of the extension point passes. */
  readonly props: IPropsOf<TPoint>;
  /** Which of the module's plugins of the extension point, in the order of its configuration; `0` by default. */
  readonly index?: number;
  /** The name of the module's registration; its slug by default. */
  readonly name?: string;
  /** The test platform to register the module in, created with `extensionPoints` that offer the extension point; otherwise one is created from the arguments. */
  readonly platform?: ITestPlatform;
}
