import type { ICreateTestPlatformArgs } from "./ICreateTestPlatformArgs.ts";
import type { IModule } from "./IModule.ts";
import type { ITestPlatform } from "./ITestPlatform.ts";

/** The arguments of `createModulePagesRouter` and the props of `ModuleRouteStory`. */
export interface ICreateModulePagesRouterArgs extends Omit<ICreateTestPlatformArgs, "module"> {
  /** The module configuration, the default export of the module's `./module`. */
  readonly module: IModule;
  /** The name of the module's registration; its slug by default. */
  readonly name?: string;
  /**
   * Where the router starts, below `/<slug>` and with search parameters
   * (`/servers?status=blocked`); the module's start page by default.
   */
  readonly path?: string;
  /**
   * The test platform to register the module in, for a test that changes
   * permissions or publishes events; otherwise one is created from the
   * arguments that answers `fetch` with the global `fetch`, for MSW.
   */
  readonly platform?: ITestPlatform;
}
