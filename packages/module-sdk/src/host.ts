export { createPluginRegistry } from "./services/createPluginRegistry.ts";
export {
  PluginRegistryProvider,
  type IPluginRegistryProviderProps,
} from "./providers/PluginRegistryProvider.tsx";
export { createModulePagesRoute } from "./services/createModulePagesRoute.tsx";
export { PLATFORM_EXTENSION_POINTS } from "./constants/PLATFORM_EXTENSION_POINTS.ts";
export type { ICreatePluginRegistryArgs } from "./interfaces/ICreatePluginRegistryArgs.ts";
export type { ICreateModulePagesRouteArgs } from "./interfaces/ICreateModulePagesRouteArgs.ts";
export type { IPluginRegistry } from "./interfaces/IPluginRegistry.ts";
export type { IPluginRegistryContext } from "./interfaces/IPluginRegistryContext.ts";
export type { IPluginSource } from "./interfaces/IPluginSource.ts";
export type { IPluginFallbacks } from "./interfaces/IPluginFallbacks.ts";
export type { IPluginProblem } from "./interfaces/IPluginProblem.ts";
export type { IPluginProblemKind } from "./interfaces/IPluginProblemKind.ts";
export type { IRegisterModuleArgs } from "./interfaces/IRegisterModuleArgs.ts";
export type { IResolvedPlugin } from "./interfaces/IResolvedPlugin.ts";
export {
  type CreateEventStreamOptions,
  createEventStream,
  type PlatformEventStream,
} from "./host/createEventStream.ts";
export { type CreatePlatformInput, createPlatform } from "./host/createPlatform.ts";
export { type CreatePlatformFetchOptions, createPlatformFetch } from "./host/createPlatformFetch.ts";
export { isOwnOriginPath } from "./isOwnOriginPath.ts";
export { PlatformProvider, type PlatformProviderProps } from "./PlatformContext.tsx";

// Deprecated: removed with FUN-210, when the host loads modules by their module configuration.
export { type CreateModuleRouteInput, createModuleRoute } from "./host/createModuleRoute.tsx";
export { isModuleRoutes } from "./defineRoutes.ts";
