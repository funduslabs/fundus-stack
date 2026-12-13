import type { AnyRoute } from "@tanstack/react-router";
import type { Platform } from "./Platform.ts";

/** The arguments of `createModulePagesRoute`. */
export interface ICreateModulePagesRouteArgs {
  /** The host's layout route the module's route goes below. */
  readonly parentRoute: AnyRoute;
  /** The platform object of the module; its slug is the path. */
  readonly platform: Platform;
  /**
   * The loaded values of the module's plugins of `platformRoutes`, unchecked:
   * each should be an `ICreateModuleRoutes`.
   */
  readonly pages: readonly unknown[];
}
