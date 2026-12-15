import type { IExtensionPoint } from "./IExtensionPoint.ts";
import type { IModule } from "./IModule.ts";
import type { ITestPlatform } from "./ITestPlatform.ts";

/** The module of the development host, loaded and checked. */
export interface ILoadedDevHostModule {
  /** The slug of the module. */
  readonly slug: string;
  /** The test platform the module is registered in. */
  readonly test: ITestPlatform;
  /** The module configuration, unless it could not be loaded or is defective. */
  readonly module?: IModule;
  /** Why the module could not be loaded or is defective. */
  readonly error?: string;
  /** The extension points of other modules the module has plugins for. */
  readonly extensionPoints: readonly IExtensionPoint[];
}
